const radians = Math.PI / 180;
const legs = [
  {
    file: 'leg-back.png', origin: [888,20], root: [925,493],
    hip: [926.16,517.98], knee: [1057.48,263.63], ankle: [1249.97,151.68],
    toe: [1298,40], heel: [1242,194], cuff: [-28,5],
    bodyWidth: 459, shoeBox: [1220,31,1335,204],
    turns: [
      [-1.56,19.83,-4.11], [-3.59,25.53,-7.58], [-4.93,26.47,-10.99],
      [-5.42,21.17,-10.48], [-4.28,11.98,-8.13], [-2.40,3.72,-4.06],
      [-.54,-.03,.13], [.26,2.78,.96], [.37,8.49,.28], [-.53,15.01,-1.90],
    ],
  },
  {
    file: 'leg-front.png', origin: [945,80], root: [1050,551],
    hip: [1050,551], knee: [1091,259], ankle: [1423,215],
    toe: [1442,105], heel: [1435,286], cuff: [-30,7],
    bodyWidth: 550, shoeBox: [1382,90,1490,306],
    turns: [
      [.11,-.68,.41], [-.59,2.41,-.77], [.14,2.28,1.01],
      [2.06,-1.61,4.28], [4.35,-7.42,8.12], [6.28,-13.18,11.44],
      [6.87,-16.18,12.28], [5.81,-14.89,10.39], [3.47,-9.88,6.68], [1.26,-4.31,3.03],
    ],
  },
];

function axis(a, b) {
  const x=b[0]-a[0], y=b[1]-a[1], length=Math.hypot(x,y);
  return [x/length,y/length];
}

function smooth(lo, hi, x) {
  const t=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));
  return t*t*(3-2*t);
}

function angles(keys, phase) {
  // The two five-second kicks repeat through the ten-second light cycle.
  const f=(2*phase%1)*keys.length, i=Math.floor(f), t=f-i;
  const get=n => keys[(i+n+keys.length)%keys.length];
  const a=get(-1), b=get(0), c=get(1), d=get(2);
  return b.map((value,j) => radians*(value+.5*t*(c[j]-a[j]+t*(2*a[j]-5*value+
    4*c[j]-d[j]+t*(3*value-3*c[j]+d[j]-a[j])))));
}

function endpoint(p, parent, origin, angle) {
  const x=p[0]-parent[0], y=p[1]-parent[1], c=Math.cos(angle), s=Math.sin(angle);
  return [origin[0]+c*x-s*y,origin[1]+s*x+c*y];
}

function bonePose(leg, phase, body) {
  const [u,v,w]=angles(leg.turns,phase);
  const thigh=Math.atan2(body[1],body[0])+u, shin=thigh+v, shoe=shin+w;
  const [rx,ry]=leg.root;
  const hip=[body[0]*rx-body[1]*ry+body[2],body[1]*rx+body[0]*ry+body[3]];
  const knee=endpoint(leg.knee,leg.hip,hip,thigh);
  const ankle=endpoint(leg.ankle,leg.knee,knee,shin);
  return {hip,knee,ankle,thigh,shin,shoe};
}

export function legJoints(phase,body) {
  return legs.map(leg => {
    const p=bonePose(leg,phase,body);
    return {hip:p.hip,knee:p.knee,ankle:p.ankle,
      toe:endpoint(leg.toe,leg.ankle,p.ankle,p.shoe),heel:endpoint(leg.heel,leg.ankle,p.ankle,p.shoe)};
  });
}

async function skin(leg) {
  const image=new Image();
  image.src=new URL('./assets/'+leg.file,import.meta.url).href;
  await image.decode();
  const canvas=new OffscreenCanvas(image.width,image.height);
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0);
  const rgba=ctx.getImageData(0,0,image.width,image.height).data;
  const [ux,uy]=axis(leg.hip,leg.ankle);
  const along=axis(leg.hip,leg.knee), shin=axis(leg.knee,leg.ankle);
  const joint=axis([0,0],[along[0]+shin[0],along[1]+shin[1]]);
  const bins=new Map(), step=13;
  // Cross sections follow just this leg's matte, including its heel behind the ankle.
  for (let y=0; y<image.height; y++) for (let x=0; x<leg.bodyWidth; x++) {
    if (!rgba[(y*image.width+x)*4+3]) continue;
    const dx=x+leg.origin[0]-leg.hip[0], dy=y+leg.origin[1]-leg.hip[1];
    const at=Math.floor((dx*ux+dy*uy)/step), across=dy*ux-dx*uy;
    const span=bins.get(at) || [Infinity,-Infinity];
    span[0]=Math.min(span[0],across); span[1]=Math.max(span[1],across);
    bins.set(at,span);
  }
  const min=Math.min(...bins.keys()), max=Math.max(...bins.keys());
  const vertices=[], tex=[], indices=[], kneeWeights=[], footWeights=[];
  const columns=13;
  for (let row=min-1; row<=max+2; row++) {
    const station=row*step;
    const spans=[-2,-1,0,1].map(d => bins.get(Math.max(min,Math.min(max,row+d)))).filter(Boolean);
    const low=Math.min(...spans.map(p=>p[0]))-3, high=Math.max(...spans.map(p=>p[1]))+3;
    for (let col=0; col<columns; col++) {
      const n=low+(high-low)*col/(columns-1);
      const x=leg.hip[0]+station*ux-n*uy, y=leg.hip[1]+station*uy+n*ux;
      vertices.push(x,y); tex.push((x-leg.origin[0])/image.width,(y-leg.origin[1])/image.height);
      kneeWeights.push(smooth(-32,32,(x-leg.knee[0])*joint[0]+(y-leg.knee[1])*joint[1]));
      footWeights.push(smooth(...leg.cuff,(x-leg.ankle[0])*shin[0]+(y-leg.ankle[1])*shin[1]));
      if (row>min-1 && col>0) {
        const i=vertices.length/2-1, j=i-columns;
        indices.push(j-1,i-1,i,j-1,i,j);
      }
    }
  }
  const rest=Float32Array.from(vertices);
  const stocking={
    image,rest,uv:Float32Array.from(tex),indices:Uint16Array.from(indices),
    deform(phase,motion,out) {
      const p=bonePose(leg,phase,motion.body);
      for (let j=0; j<kneeWeights.length; j++) {
        const foot=footWeights[j];
        // Both neighbouring rotations share their real joint, keeping the connection continuous.
        const a=foot>0 ? p.shin+foot*(p.shoe-p.shin) : p.thigh+kneeWeights[j]*(p.shin-p.thigh);
        const pivot=foot>0 ? leg.ankle : leg.knee, target=foot>0 ? p.ankle : p.knee;
        const x=rest[2*j]-pivot[0], y=rest[2*j+1]-pivot[1], c=Math.cos(a), s=Math.sin(a);
        out[2*j]=target[0]+c*x-s*y;
        out[2*j+1]=target[1]+s*x+c*y;
      }
    },
  };
  const [left,top,right,bottom]=leg.shoeBox, shoeVertices=[], shoeTex=[], shoeIndices=[];
  for (let j=0; j<=6; j++) for (let i=0; i<=4; i++) {
    const x=left+(right-left)*i/4, y=top+(bottom-top)*j/6;
    shoeVertices.push(x,y);
    shoeTex.push((leg.bodyWidth+12+x-left)/image.width,(y-top)/image.height);
    if (i && j) {
      const k=j*5+i;
      shoeIndices.push(k-6,k-1,k,k-6,k,k-5);
    }
  }
  const sole=Float32Array.from(shoeVertices);
  const shoe={
    image,rest:sole,uv:Float32Array.from(shoeTex),indices:Uint16Array.from(shoeIndices),
    deform(phase,motion,out) {
      const p=bonePose(leg,phase,motion.body), c=Math.cos(p.shoe), s=Math.sin(p.shoe);
      for (let i=0; i<sole.length; i+=2) {
        const x=sole[i]-leg.ankle[0], y=sole[i+1]-leg.ankle[1];
        out[i]=p.ankle[0]+c*x-s*y;
        out[i+1]=p.ankle[1]+s*x+c*y;
      }
    },
  };
  return [stocking,shoe];
}

export async function buildLegs() {
  return (await Promise.all(legs.map(skin))).flat();
}
