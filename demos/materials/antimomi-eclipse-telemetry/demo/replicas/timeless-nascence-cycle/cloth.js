const panels = [
  {
    file: 'cloth-rise.png', plane: 'behind', origin: [798,61],
    spine: [[833,349],[838,320],[844,302],[857,275],[882,248],[915,228],
      [948,207],[967,187],[972,162],[972,136],[969,110],[961,78]],
    roll: [[0,0,25,46,58],[0,0,18,33,40],[0,0,7,8,8],[0,0,6,4,0],
      [0,0,6,0,0],[0,0,5,0,0],[0,0,0,0,0],[0,0,14,12,5],
      [0,0,26,29,30],[0,0,36,48,62]],
    turns: [
      [-4,-21,-15,41,64], [2,-21,-33,15,52], [-12,6,-36,-45,7], [-11,10,-29,-50,-9],
      [7,15,-31,-44,-10], [5,8,-11,-24,-11], [-3,0,0,-1,-2], [-2,-7,1,23,18],
      [-3,-15,-3,41,39], [-2,-19,-12,46,64],
    ],
  }, {
    file: 'cloth-short.png', plane: 'behind', origin: [640,779],
    spine: [[637,793],[669,818],[700,838],[735,852],[765,865],[793,875],
      [822,893],[848,913],[874,935],[894,954]],
    turns: [
      [4,13,8,-16,-25], [4,16,17,-14,-30], [5,17,20,-7,-20], [1,13,18,1,-9],
      [-5,6,16,9,5], [-8,0,11,8,-1], [3,-4,-2,-1,-5], [8,-1,-9,-11,-16],
      [3,3,-5,-20,-29], [0,6,-2,-24,-33],
    ],
  }, {
    file: 'cloth-long.png', plane: 'front', origin: [850,721],
    spine: [[856,804],[875,808],[904,826],[941,854],[985,858],[1039,857],[1090,856],
      [1130,851],[1170,840],[1206,822],[1240,797],[1271,790],[1313,797],[1347,804],[1377,812]],
    tilt: [17,4,13,18,23,24,23,25,25,24],
    roll: [
      [0,0,29,0,35,76,75,62,40],[0,0,47,37,7,51,73,43,27],
      [0,0,56,53,28,0,68,61,39],[0,0,39,62,55,19,21,0,0],
      [0,0,7,69,57,27,0,0,0],[0,0,0,58,56,36,37,0,0],
      [0,0,17,40,63,37,50,19,12],[0,0,26,32,59,48,48,26,16],
      [0,0,33,30,47,61,50,25,16],[0,0,35,25,43,66,75,54,35],
    ],
    turns: [
      [-15,-9,2,2,9,10,0,-3],[-2,3,12,-3,-9,-11,-19,-9],[0,6,17,1,-7,-13,-42,-42],
      [-20,-4,24,13,0,-10,-50,-70],[-20,-26,22,37,18,1,-42,-67],
      [-20,-34,10,36,38,20,-29,-56],[-20,-38,1,28,48,38,-14,-46],
      [-20,-37,-4,12,43,52,8,-24],[-20,-31,-7,3,33,46,19,-2],[-20,-21,-4,-1,21,30,14,9],
    ],
  },
];

const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
const rad = Math.PI/180;

// The photographed axes carry the material coordinates from the sewn edge to the tip.
function restChain(spine) {
  const rows = [];
  for (let i=0; i<spine.length-1; i++) {
    const p0=spine[Math.max(0,i-1)], p1=spine[i], p2=spine[i+1], p3=spine[Math.min(i+2,spine.length-1)];
    const steps=Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/8);
    for (let j=0; j<steps; j++) {
      const t=j/steps;
      rows.push(p1.map((b,k) => b + .5*t*(p2[k]-p0[k]+t*(2*p0[k]-5*b+4*p2[k]-p3[k]
        +t*(3*(b-p2[k])+p3[k]-p0[k])))));
    }
  }
  rows.push(spine.at(-1));
  let length=0;
  return rows.map(([x,y],i) => {
    const next=rows[Math.min(i+1,rows.length-1)], prev=rows[Math.max(i-1,0)];
    const ds=Math.hypot(next[0]-x,next[1]-y);
    const row={x,y,at:length,ds,angle:Math.atan2(next[1]-y,next[0]-x),
      tangent:Math.atan2(next[1]-prev[1],next[0]-prev[0])};
    length+=ds;
    return row;
  });
}

function bindPoint(x,y,chain) {
  let best=Infinity, bind;
  for (let i=0; i<chain.length-1; i++) {
    const a=chain[i], b=chain[i+1], dx=b.x-a.x, dy=b.y-a.y;
    const v=clamp(((x-a.x)*dx+(y-a.y)*dy)/(a.ds*a.ds),0,1);
    const rx=x-a.x-dx*v, ry=y-a.y-dy*v, dist=rx*rx+ry*ry;
    if (dist>=best) continue;
    best=dist;
    const tx=(1-v)*Math.cos(a.tangent)+v*Math.cos(b.tangent);
    const ty=(1-v)*Math.sin(a.tangent)+v*Math.sin(b.tangent);
    const scale=Math.hypot(tx,ty);
    bind={i,v,along:(rx*tx+ry*ty)/scale,across:(ry*tx-rx*ty)/scale};
  }
  return bind;
}

function bendAngles(poses,phase) {
  const time=phase*40, frame=Math.floor(time), u=time-frame;
  const a=1-u, weights=[a*a*a,4-6*u*u+3*u*u*u,1+3*u+3*u*u-3*u*u*u,u*u*u];
  return poses[0].map((_,k) => weights.reduce((sum,w,j) =>
    sum+w*poses[(frame+j+9)%10][k],0)*rad/6);
}

const stations=[0,.23,.47,.72,1];
const longStations=[0,.15,.29,.43,.58,.72,.86,1];
const widthStations=[0,.18,.32,.46,.60,.75,.87,.96,1];
function direction(angles,s,locations=stations) {
  let k=0;
  while (k<locations.length-2 && s>locations[k+1]) k++;
  const t=(s-locations[k])/(locations[k+1]-locations[k]), e=t*t*(3-2*t);
  const root=clamp(s/.12,0,1);
  return (angles[k]*(1-e)+angles[k+1]*e)*root*root*(3-2*root);
}

async function makePanel({file,plane,origin,spine,turns,roll,tilt}) {
  const image=new Image();
  image.src=new URL('./assets/'+file,import.meta.url).href;
  await image.decode();

  const chain=restChain(spine), size=chain.length, length=chain.at(-1).at;
  const pitch=tilt?.map(value => [value]);
  const bx=new Float64Array(size), by=new Float64Array(size);
  const tx=new Float64Array(size), ty=new Float64Array(size);
  const width=new Float64Array(size).fill(1);
  const rest=[], uv=[], indices=[], binding=[];
  const nx=Math.ceil(image.width/14), ny=Math.ceil(image.height/14);
  const alpha=new OffscreenCanvas(image.width,image.height).getContext('2d');
  alpha.drawImage(image,0,0);
  const rgba=alpha.getImageData(0,0,image.width,image.height).data;
  for (let y=0; y<=ny; y++) {
    for (let x=0; x<=nx; x++) {
      const sx=x*image.width/nx, sy=y*image.height/ny;
      const px=origin[0]+sx, py=origin[1]+sy;
      rest.push(px,py);
      uv.push(sx/image.width,sy/image.height);
      binding.push(bindPoint(px,py,chain));
      if (x===nx || y===ny) continue;
      let occupied=false;
      for (let j=Math.floor(sy); !occupied && j<Math.ceil((y+1)*image.height/ny); j++) {
        for (let k=Math.floor(sx); k<Math.ceil((x+1)*image.width/nx); k++) {
          if (rgba[4*(j*image.width+k)+3]) { occupied=true; break; }
        }
      }
      if (occupied) {
        const i=y*(nx+1)+x;
        indices.push(i,i+nx+1,i+nx+2,i,i+nx+2,i+1);
      }
    }
  }

  function deform(phase,motion,out) {
    const angles=bendAngles(turns,phase);
    const twist=roll && bendAngles(roll,phase);
    const projection=pitch ? Math.cos(bendAngles(pitch,phase)[0]) : 1;
    bx[0]=chain[0].x;
    by[0]=chain[0].y;
    for (let i=0; i<size-1; i++) {
      const a=chain[i], turn=direction(angles,(a.at+.5*a.ds)/length,pitch ? longStations : stations);
      bx[i+1]=bx[i]+a.ds*projection*Math.cos(a.angle+turn);
      by[i+1]=by[i]+a.ds*projection*Math.sin(a.angle+turn);
    }
    for (let i=0; i<size; i++) {
      const hi=Math.min(i+1,size-1), lo=Math.max(i-1,0);
      const dx=bx[hi]-bx[lo], dy=by[hi]-by[lo], d=Math.hypot(dx,dy);
      tx[i]=dx/d;
      ty[i]=dy/d;
      // A cross section retains its fabric width as its side turns toward the camera.
      if (twist) width[i]=Math.cos(direction(twist,chain[i].at/length,
        twist.length===widthStations.length ? widthStations : stations));
    }
    const [c,s,mx,my]=motion.body;
    for (let n=0; n<binding.length; n++) {
      const {i,v,along,across}=binding[n], w=1-v;
      const dx=w*tx[i]+v*tx[i+1], dy=w*ty[i]+v*ty[i+1], d=Math.hypot(dx,dy);
      const breadth=across*(w*width[i]+v*width[i+1]);
      const x=w*bx[i]+v*bx[i+1]+(along*dx-breadth*dy)/d;
      const y=w*by[i]+v*by[i+1]+(along*dy+breadth*dx)/d;
      out[n*2]=c*x-s*y+mx;
      out[n*2+1]=s*x+c*y+my;
    }
  }
  return {image,plane,rest:new Float32Array(rest),uv:new Float32Array(uv),indices:new Uint16Array(indices),deform};
}

export async function buildCloth() {
  return Promise.all(panels.map(makePanel));
}
