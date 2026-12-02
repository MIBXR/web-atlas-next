export const glassBounds = { x: 0, y: 218, width: 1260, height: 622 };
export const frontBounds = { x: 230, y: 407, width: 1030, height: 433 };

const tau = 2*Math.PI;
const mix = (a,b,t) => a.map((v,i)=> v+(b[i]-v)*t);
const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
const unit = a => a.map(v=>v/Math.hypot(...a));
const along = (p,d,t) => p.map((v,i)=>v+d[i]*t);
const path = points => {
  const result = new Path2D();
  result.moveTo(...points[0]);
  for (const p of points.slice(1)) result.lineTo(...p);
  return result;
};
function polygon(ctx, points, fill, stroke, width=1) {
  const shape=path(points); shape.closePath();
  if (fill) { ctx.fillStyle=fill; ctx.fill(shape); }
  if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=width; ctx.stroke(shape); }
}
function line(ctx, points, ink, width=1) {
  ctx.strokeStyle=ink; ctx.lineWidth=width; ctx.stroke(path(points));
}
function gradient(ctx, a, b, stops) {
  const paint=ctx.createLinearGradient(...a,...b);
  for (const [t,color] of stops) paint.addColorStop(t,color);
  return paint;
}

// An isosceles right prism. Its base is z=0 and the two optical faces are z=84±x.
const project = ([x,y,z]) => [1155+74*x/84-145*y/282-8*z/84,495.5+9.5*x/84+242*y/282-55.5*z/84];
const normalIn = unit([-1,0,1]), normalOut = unit([-1,0,-1]);
function refract(direction, normal, eta) {
  const cos = -dot(direction,normal);
  const discriminant=1-eta*eta*(1-cos*cos);
  if (discriminant<0) return null;
  const normalPart = eta*cos-Math.sqrt(discriminant);
  return direction.map((v,i)=>eta*v+normalPart*normal[i]);
}
const difference = (a,b) => a.map((v,i)=>v-b[i]);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

function trace(start, incident, index, receiverX) {
  const inside=refract(incident,normalIn,1/index);
  const hit=along(start,inside,-start[2]/inside[2]);
  const reflected=[inside[0],inside[1],-inside[2]];
  const end=along(hit,reflected,(84-hit[0])/(reflected[0]+reflected[2]));
  const outside=refract(reflected,normalOut,index);
  const exit=project(end);
  const direction=difference(project(along(end,outside,1)),exit);
  return {entry:project(start),bounce:project(hit),exit,
    receiver:along(exit,direction,(receiverX-exit[0])/direction[0])};
}

const beams=[
  {label:'TEXT', color:'#84beff', slit:[122,244], plate:[313,328], size:[75,40], angle:-.94,
    ior:1.526, height:39, depthSlope:-.32, receiverX:1254},
  {label:'AUDIO', color:'#9fd6e5', slit:[122,473], plate:[263,452], size:[73,36], angle:-.91,
    ior:1.518, height:43, depthSlope:-.29, receiverX:1309},
  {label:'CODE', color:'#b59aff', slit:[122,548], plate:[506,603], size:[101,49], angle:-.41,
    ior:1.536, height:38, depthSlope:-.21, receiverX:1235},
  {label:'VISION', color:'#98aaff', slit:[122,837], plate:[369,738], size:[88,42], angle:.16,
    ior:1.530, height:38, depthSlope:-.15, receiverX:1272}
].map((beam,index)=>{
  const start=[beam.height-84,45+58*index,beam.height], entry=project(start);
  const slope=(entry[1]-beam.plate[1])/(entry[0]-beam.plate[0]);
  // Solve the incident direction in prism coordinates along the projected line from the splitter.
  const origin=project([0,0,0]);
  const base=difference(project([1,0,beam.depthSlope]),origin);
  const axis=difference(project([0,1,0]),origin);
  const y=(slope*base[0]-base[1])/(axis[1]-slope*axis[0]);
  const incident=unit([1,y,beam.depthSlope]);
  const ray=trace(start,incident,beam.ior,beam.receiverX);
  const dispersed=trace(start,incident,beam.ior+.010,beam.receiverX);
  return {...beam,index,ray,dispersed,front:index>=2};
});

const ports=[beams[0],beams[1],beams[3],beams[2]];
const focal=820, eye=[1240,548];
function station(x,y,z,r,angle,depth) {
  const scale=1+z/focal;
  const base=[(x-eye[0])*scale,(y-eye[1])*scale,z];
  return Array.from({length:4},(_,j)=>{
    const a=angle+j*tau/4, h=r*Math.cos(a), d=depth*Math.sin(a);
    const world=[base[0]-.43*d+.15*h,base[1]+h-.13*d,base[2]+d];
    const k=focal/(focal+world[2]);
    return {p:[eye[0]+world[0]*k,eye[1]+world[1]*k], z:world[2]};
  });
}
const stations=[
  ports.map(({ray},j)=>({p:ray.receiver,z:[62,-78,-48,107][j]})),
  station(1350,661,-20,90,2.93,103),
  station(1452,682,-42,82,3.37,125),
  station(1554,659,58,88,3.56,115),
  station(1630,618,155,73,3.71,94),
  station(1706,604,280,54,3.98,76)
];
const rings=[ports.map(({ray},j)=>({p:ray.exit,z:stations[0][j].z})),...stations];
const near = z=>Math.max(.06,Math.min(1,(248-z)/370));
const members=[], panels=[];
function member(a,b,kind,j) {
  members.push({a,b,kind,j,z:(a.z+b.z)*.5});
}
for (let i=1;i<rings.length;i++) {
  const r=rings[i], prev=rings[i-1];
  for (let j=0;j<4;j++) {
    const k=(j+1)%4;
    member(prev[j],r[j],i===1 ? 'ray' : 'rail',j);
    member(r[j],r[k],'hoop',j);
    if (i===1) continue;
    const a=i%2 ? prev[j] : prev[k], b=i%2 ? r[k] : r[j];
    member(a,b,'brace',j);
    panels.push({points:[prev[j].p,r[j].p,(i%2 ? r[k] : prev[k]).p],j,
      z:(a.z+b.z+r[j].z)/3,i});
  }
}
// A second optical path is visible through the open cells of the outer cage.
const bore=stations.map(ring=>{
  const center=[0,1].map(k=>ring.reduce((sum,v)=>sum+v.p[k],0)/4);
  return ring.map(({p,z})=>({p:mix(center,p,.58),z:z*.58+68}));
});
for (const [i,r] of bore.entries()) {
  for (const [j,p] of r.entries()) {
    if (i) member(bore[i-1][j],p,'core',j);
    if (i===0 || i===2 || i===bore.length-1) member(p,r[(j+1)%4],'core',j);
  }
}
members.sort((a,b)=>b.z-a.z);
panels.sort((a,b)=>b.z-a.z);
const wires=document.createElement('canvas');
const wireOrigin=[930,470];
wires.width=825; wires.height=310;
function buildLattice() {
  const ctx=wires.getContext('2d'); ctx.translate(-wireOrigin[0],-wireOrigin[1]);
  for (const {points,j,z,i} of panels) {
    const w=near(z);
    ctx.globalAlpha=(i+j)%3===0 ? .065+.075*w : .014+.020*w;
    polygon(ctx,points,ports[j].color);
  }
  for (const {a,b,z,j,kind} of members) {
    if (kind==='ray') {
      const {ray,dispersed,color}=ports[j];
      ctx.globalAlpha=1;
      line(ctx,[ray.exit,ray.receiver],color+'48',4.2);
      line(ctx,[dispersed.exit,dispersed.receiver],color+'9c',.85);
      line(ctx,[ray.exit,ray.receiver],'#daeaffb5',1);
      continue;
    }
    const rail=kind==='rail', hoop=kind==='hoop', w=near(z);
    const ink=ports[j].color;
    const gradientInk=gradient(ctx,a.p,b.p,[[0,ink],[1,'#d4e2ff']]);
    if (rail) {
      ctx.globalAlpha=.26+.55*w;
      line(ctx,[a.p,b.p],'#151f43',1.8+3.6*w);
      ctx.globalAlpha=.25+.37*w;
      line(ctx,[a.p,b.p],ink,1.1+2.5*w);
    }
    ctx.globalAlpha=rail ? .33+.6*w : hoop ? .20+.55*w : kind==='core' ? .10+.22*w : .08+.32*w;
    line(ctx,[a.p,b.p],gradientInk,rail ? .7+.75*w : (hoop ? .55+.77*w : .55+.28*w));
  }
  for (let i=1;i<rings.length;i++) {
    for (const [j,{p:[x,y],z}] of rings[i].entries()) {
      const w=near(z);
      ctx.globalAlpha=.36+.62*w;
      if ((j+i)%3===0) {
        const d=2.3+1.1*w;
        polygon(ctx,[[x-d,y],[x,y-d],[x+d,y],[x,y+d]],'#172442','#c6d7fc',.85);
      } else {
        ctx.fillStyle='#cfdeff'; ctx.fillRect(x-.9,y-.9,1.8,1.8);
      }
    }
  }
  // Paired ruled edges mark the two aperture stops in the lattice.
  for (const i of [1,stations.length-1]) {
    const ring=stations[i], inner=bore[i];
    for (const j of [0,1,2,3]) {
      const k=(j+1)%4, a=ring[j].p, b=ring[k].p;
      const a1=mix(a,inner[j].p,.19), b1=mix(b,inner[k].p,.19);
      ctx.globalAlpha=.28+.40*near(ring[j].z);
      polygon(ctx,[a,b,b1,a1],gradient(ctx,a,b,[[0,'#263c64'],[.55,'#828ebc'],[1,'#465983']]));
      line(ctx,[a1,b1],'#abbde6',.70);
      if (j!==1) continue;
      for (let n=1;n<14;n++) {
        const pos=mix(a,b,n/14), stop=mix(a1,b1,n/14);
        line(ctx,[pos,mix(pos,stop,n%4===0?1:.52)],'#ebf1ff',.75);
      }
    }
  }
}
buildLattice();

const routes=ports.map(({slit,plate,ray,front},j)=>{
  const pts=[slit,plate,ray.entry,ray.bounce,...rings.map(r=>r[j].p)];
  let total=0;
  const lengths=pts.slice(1).map((p,i)=>{
    const start=total; total+=Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]);
    return {start,end:total,a:pts[i],b:p,front:i<2 ? front : i<4};
  });
  return {lengths,total};
});
function packets(ctx,phase,frontLayer) {
  for (const [j,{lengths,total}] of routes.entries()) {
    const head=((phase/tau*2+[.07,.47,.74,.25][j])%1)*(total+56);
    for (const {a,b,start,end,front} of lengths) {
      if (front!==frontLayer) continue;
      const lo=Math.max(head-56,start), hi=Math.min(head,end);
      if (hi<=lo) continue;
      const tail=mix(a,b,(lo-start)/(end-start)), tip=mix(a,b,(hi-start)/(end-start));
      const fade=Math.min(1,head/12,(total+56-head)/18);
      const paint=gradient(ctx,tail,tip,[lo,hi].map((s,i)=>[i,`rgba(213,231,255,${.93*((s-head+56)/56)**2})`]));
      ctx.globalAlpha=.48*fade; line(ctx,[tail,tip],paint,4.5);
      ctx.globalAlpha=fade; line(ctx,[tail,tip],paint,1.65);
      if (hi===head) {
        ctx.fillStyle='#e3efff';
        ctx.beginPath();ctx.arc(...tip,1.4,0,tau);ctx.fill();
      }
    }
  }
  ctx.globalAlpha=1;
}

const corners=[[-84,0],[0,84],[84,0]];
const bevelRing=corners.flatMap((p,i)=>[mix(p,corners[(i+2)%3],.056),mix(p,corners[(i+1)%3],.056)]);
function prismRing(y,scale=1) {
  return bevelRing.map(([x,z])=>project([x*scale,y,(z-28)*scale+28]));
}
const farCap=prismRing(282,.91), foot=prismRing(277), shoulder=prismRing(5), cap=prismRing(0,.91);
const face=(a,b,i)=>[a[i],a[(i+1)%6],b[(i+1)%6],b[i]];
const inks=['#d5ddff','#6e90eb','#ccdeff','#96acfa','#d4caff','#5367ac'];

function backCrystal(ctx) {
  polygon(ctx,foot,'#53689b23','#859bd775');
  polygon(ctx,face(foot,shoulder,5),gradient(ctx,shoulder[5],foot[0],
    [[0,'#5779bf3c'],[.46,'#2739644a'],[.74,'#798dc636'],[1,'#a4acdf52']]),'#879dc390');
  polygon(ctx,farCap,'#34497151','#889acb8a');
  for (const {ray,color} of beams) {
    line(ctx,[ray.entry,ray.bounce,ray.exit],color+'52',3.2);
  }
}

function glassFace(ctx,i,source,phase) {
  const quad=face(shoulder,foot,i);
  const shape=path(quad); shape.closePath();
  const narrow=i%2===0;
  const mid=mix(quad[0],quad[2],.5);
  ctx.save(); ctx.clip(shape);
  // A planar facet magnifies its own oblique view of the rear interfaces.
  const scale=i===1 ? 1.075 : .94;
  ctx.translate(mid[0]+(i===1 ? -5 : 7),mid[1]+(i===1 ? 5 : -3));
  ctx.transform(scale,.018*(i-2),-.014*(i-2),scale,0,0);
  ctx.globalAlpha=narrow ? .27 : .58;
  ctx.drawImage(source,frontBounds.x-mid[0],frontBounds.y-mid[1]);
  ctx.restore();
  const coat=gradient(ctx,quad[0],quad[1],narrow
    ? [[0,'#495d967a'],[.32,'#dbe8ffd9'],[.57,inks[i]+'94'],[1,'#788ac862']]
    : i===1 ? [[0,'#829fe16b'],[.13,'#99bbfc47'],[.43,'#22376020'],[.92,'#7185c044'],[1,'#c0d5ff7a']]
    : [[0,'#a7a9f36b'],[.075,'#475f993d'],[.42,'#24315f1c'],[.82,'#6b7db841'],[1,'#adbef167']]);
  polygon(ctx,quad,coat);
  if (!narrow) {
    ctx.save();ctx.clip(shape);
    // The long reflected light is cut at different angles by the two face normals.
    const center=mix(quad[0],quad[3],(i===1 ? .34 : .67)+.035*Math.sin(phase));
    const extent=i===1 ? 42 : 68, direction=i===1 ? -.43 : .64;
    const sweep=gradient(ctx,[center[0]-extent*direction,center[1]-extent],
      [center[0]+extent*direction,center[1]+extent],
      [[0,'#94acfd00'],[.33,'#8796e00b'],[.47,'#a5b8f12d'],[.5,'#e2ecff56'],
        [.516,'#b9c8eb29'],[.69,'#8a9ef317'],[1,'#94acfd00']]);
    ctx.fillStyle=sweep; ctx.fillRect(928,430,315,335);
    ctx.restore();
  }
}

function contact(ctx,p,color,r,angle,strength) {
  ctx.save();ctx.translate(...p);ctx.rotate(angle);
  ctx.scale(1,.33);
  const fire=ctx.createRadialGradient(0,0,0,0,0,r);
  fire.addColorStop(0,'#f7faff');fire.addColorStop(.12,'#d6e6ffdf');
  fire.addColorStop(.35,color+'9c');fire.addColorStop(1,color+'00');
  ctx.globalAlpha=strength;ctx.fillStyle=fire;ctx.fillRect(-r,-r,2*r,2*r);
  ctx.restore();
}
function frontCrystal(ctx,phase,source) {
  for (const i of [1,3,0,4,2]) glassFace(ctx,i,source,phase);
  for (let i=0;i<6;i++) polygon(ctx,face(foot,farCap,i),inks[i]+(i%2?'56':'b3'));
  polygon(ctx,cap,gradient(ctx,cap[1],cap[4],[[0,'#b2c9fa86'],[.38,'#44558168'],[.82,'#9daae38c'],[1,'#d4e3ffb5']]),'#cddcffc2',1);
  for (let i=0;i<6;i++) polygon(ctx,face(cap,shoulder,i),inks[i]+(i%2?'ac':'dc'));
  for (const i of [0,2,4]) line(ctx,[shoulder[i],foot[i]],'#d6e3ffa8',.85);
  for (let j=0;j<36;j++) {
    const u=.07+.86*j/35, p=mix(shoulder[0],foot[0],u);
    line(ctx,[p,[p[0]+(j%5===0?4:2),p[1]+(j%5===0?2.3:1.2)]],'#becfed8a',.75);
  }
  for (const {ray:{entry,bounce,exit},dispersed,color,index} of beams) {
    const pulse=.5+.5*Math.cos(phase*2-index*1.31), spread=4.6+2.6*pulse;
    const caustic=gradient(ctx,entry,exit,[[0,color+'06'],[.36,color+'45'],[.58,'#d1deff86'],[1,color+'13']]);
    polygon(ctx,[entry,[bounce[0]-spread*.60,bounce[1]+spread],exit,[bounce[0]+spread*.60,bounce[1]-spread]],caustic);
    line(ctx,[entry,dispersed.bounce,dispersed.exit],color+'ab',1.1);
    line(ctx,[entry,bounce,exit],color+'7f',2.65);
    line(ctx,[entry,bounce,exit],'#dce8ffc7',.88);
    contact(ctx,entry,color,10,-1.03,.8);
    contact(ctx,bounce,color,18+5*pulse,-1.03,.92);
    contact(ctx,exit,color,9,-1.03,.84);
  }
}

const aperture = [[-.79,-1],[.64,-1],[1,-.39],[1,.75],[.85,1],[-.68,1],[-1,.44],[-1,-.69]];
const viewRay = [0,0,-1];

function cutPlate(beam) {
  const {plate,slit,ray,size,angle,ior,index}=beam;
  const incident=unit([...unit(difference(plate,slit)),-.16]);
  const outgoing=unit([...unit(difference(ray.entry,plate)),.30]);
  // The coating normal bisects the reflected direction and the reverse incident direction.
  const normal=unit(difference(outgoing,incident));
  const right=unit([normal[2],0,-normal[0]]), down=cross(normal,right);
  const axisU=along(right.map(v=>v*Math.cos(angle)),down,Math.sin(angle));
  const axisV=along(down.map(v=>v*Math.cos(angle)),right,-Math.sin(angle));
  const point=(u,v,h)=>along(along(along([...plate,0],axisU,u),axisV,v),normal,h);
  const wedge=index%2 ? .09 : -.10;
  const rearNormal=unit(along(normal,axisU,-wedge));
  const outer=aperture.map(([x,y])=>point(x*size[0],y*size[1],-4));
  const table=aperture.map(([x,y])=>point((.80*x+.055)*size[0],(.80*y-.045)*size[1],0));
  const rear=aperture.map(([x,y])=>point(x*size[0],y*size[1],-17+wedge*x*size[0]));
  const facets=[];

  function facet(vertices,kind) {
    const n=unit(cross(difference(vertices[1],vertices[0]),difference(vertices[2],vertices[0])));
    if (n[2]<=0) return;
    const points=vertices.map(v=>v.slice(0,2)), shape=path(points);
    shape.closePath();
    const inside=refract(viewRay,n,1/ior);
    const exit=refract(inside,rearNormal,ior);
    let sample;
    if (kind!=='rim' && exit && exit[2]<0) {
      // Each polished plane samples one displaced patch of the current frame.
      const travel=dot(difference(rear[0],vertices[0]),rearNormal)/dot(inside,rearNormal);
      const offset=along(inside.map(v=>v*travel),exit,(beam.front ? 36 : 32)/-exit[2]);
      const left=Math.floor(Math.min(...points.map(p=>p[0])))-1;
      const top=Math.floor(Math.min(...points.map(p=>p[1])))-1;
      const width=Math.ceil(Math.max(...points.map(p=>p[0])))-left+1;
      const height=Math.ceil(Math.max(...points.map(p=>p[1])))-top+1;
      sample={left,top,width,height,dx:Math.round(offset[0]),dy:Math.round(offset[1])};
    }
    const light=Math.max(0,dot(n,[-.49,-.72,.49]));
    facets.push({shape,points,sample,kind,light});
  }
  for (const [i,a] of rear.entries()) {
    const j=(i+1)%rear.length;
    facet([a,rear[j],outer[j],outer[i]],'rim');
  }
  for (const [i,a] of outer.entries()) {
    const j=(i+1)%outer.length;
    facet([a,outer[j],table[j],table[i]],'bevel');
  }
  facet(table,'table');

  const internal=refract(incident,normal,1/ior);
  const distance=dot(difference(rear[0],[...plate,0]),rearNormal)/dot(internal,rearNormal);
  const pass=along([...plate,0],internal,distance).slice(0,2);
  const through=refract(internal,rearNormal,ior);
  return {facets,frame:outer.map(v=>v.slice(0,2)),pass,
    through:through && along(pass,unit(through.slice(0,2)),beam.front ? 88 : 73)};
}

function drawPlate(ctx,beam,source,bounds) {
  const {facets,frame}=beam.cut, ink=beam.color;
  for (const {shape,points,sample,kind,light} of facets) {
    ctx.save();
    ctx.clip(shape);
    if (sample) {
      const {left,top,width,height,dx,dy}=sample;
      ctx.drawImage(source,left-bounds.x+dx,top-bounds.y+dy,width,height,left,top,width,height);
    }
    if (kind==='table') {
      ctx.fillStyle=gradient(ctx,points[0],points[4],[
        [0,ink+'58'],[.20,ink+'29'],[.205,'#d5e6ff3d'],[.26,'#c9dfff2f'],
        [.264,ink+'15'],[.76,'#9fb7e912'],[1,ink+'35']]);
    } else if (kind==='rim' || !sample) {
      ctx.fillStyle=gradient(ctx,points[0],points[1],[
        [0,'#263755'],[.38,ink+'bb'],[.72,'#3b4b68'],[1,'#b6c6df']]);
    } else {
      const alpha=Math.round(29+111*light).toString(16).padStart(2,'0');
      ctx.fillStyle=gradient(ctx,points[0],points[1],[[0,ink+alpha],[1,'#d6e4ff'+alpha]]);
    }
    ctx.fill(shape);
    ctx.restore();
    if (kind==='table') {
      line(ctx,[points[6],points[7],points[0],points[1]],'#e5f0ff89',.8);
    } else {
      line(ctx,[points[0],points[1]],light>.48 ? '#e4efffeb' : ink+'9e',light>.48 ? 1.4 : .85);
    }
  }
  const a=frame[0], b=frame[1], c=frame[2];
  line(ctx,[mix(a,b,.36),b,mix(b,c,.42)],'#f0f6ffdc',1.1);
  const edge=frame[5], tip=frame[6];
  line(ctx,[edge,tip],ink+'bd',2);
  line(ctx,[[edge[0]+.8,edge[1]+1],[tip[0]+.8,tip[1]+1]],'#d6e6ffc9',.73);
}

function collimator(ctx,{slit,plate,color,label}) {
  const [x,y]=slit;
  const direction=unit(difference(plate,slit));
  const [px,py]=along(slit,direction,-40), labelY=Math.min(y,along(slit,direction,-62)[1])-18;
  line(ctx,[[38,labelY-4],[50,labelY-4]],color,1);
  ctx.fillStyle='#dce8fa';
  ctx.font='bold 13px Consolas, monospace';
  ctx.fillText(label,55,labelY);
  polygon(ctx,[[px-4,py],[px+4,py],[px+4,py+15],[px-4,py+18]],
    gradient(ctx,[px-4,py],[px+4,py],[[0,'#37455b'],[.24,'#91a3bd'],[1,'#263348']]));
  polygon(ctx,[[px-16,py+18],[px+10,py+14],[px+17,py+17],[px+17,py+19],[px-11,py+23],[px-16,py+21]],
    '#1f2a3d','#7c8ba67d',.7);
  line(ctx,[[px-14,py+19],[px-9,py+21],[px+15,py+17]],'#a5b8d480',.75);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(Math.atan2(plate[1]-y,plate[0]-x));
  const steel=gradient(ctx,[0,-8],[0,8],[[0,'#adbed9'],[.12,'#71829c'],[.24,'#28354b'],
    [.65,'#162039'],[.78,'#4f617c'],[1,'#182336']]);
  polygon(ctx,[[-62,-4],[-51,-8],[-25,-8],[-20,-5],[-20,5],[-27,8],[-52,8],[-62,4]],steel,'#8b9bb57d',.7);
  for (let i=0;i<6;i++) line(ctx,[[-49+3*i,-6],[-49+3*i,-3+(i%3 ? 0 : 2)]],'#b7c9e29c',.75);
  line(ctx,[[-21,0],[0,0]],color+'a1',2);
  for (const offset of [-15,-5]) {
    polygon(ctx,[[offset-3,-8],[offset,-10],[offset+4,8],[offset+1,10]],
      color+'64','#d1e0f7a6',.7);
    line(ctx,[[offset+1,-7],[offset+3,5]],'#eff7ffcb',.7);
  }
  line(ctx,[[0,-3],[0,3]],'#f1f7ff',1.3);
  ctx.restore();
}

function beamSegment(ctx,a,b,color) {
  const direction=unit(difference(b,a)), n=[-direction[1],direction[0]];
  const strip=(lo,hi,ink)=>polygon(ctx,[along(a,n,lo),along(b,n,lo),along(b,n,hi),along(a,n,hi)],ink);
  strip(-3.6,3.6,color+'29');
  strip(-2.1,.8,color+'70');
  strip(.8,1.45,'#dcecffb8');
  line(ctx,[along(a,n,-3.6),along(b,n,-3.6)],color+'92',.70);
}

function channel(ctx,beam,source,bounds) {
  const {slit,plate,ray,color,cut}=beam;
  collimator(ctx,beam);
  drawPlate(ctx,beam,source,bounds);
  if (cut.through) {
    const transmission=gradient(ctx,cut.pass,cut.through,[[0,color+'80'],[1,color+'00']]);
    line(ctx,[plate,cut.pass],color+'7d',1.55);
    line(ctx,[cut.pass,cut.through],transmission,1.1);
  }
  beamSegment(ctx,slit,plate,color);
  beamSegment(ctx,plate,ray.entry,color);
  contact(ctx,plate,color,9,-.8,.76);
}

for (const beam of beams) beam.cut=cutPlate(beam);

export function drawRibbon(ctx,phase,front,source) {
  ctx.save();
  ctx.lineJoin='bevel';
  if (!front) {
    ctx.drawImage(wires,...wireOrigin);
    backCrystal(ctx);
  }
  for (const beam of beams) {
    if (beam.front===front) channel(ctx,beam,source,front ? frontBounds : glassBounds);
  }
  if (front) frontCrystal(ctx,phase,source);
  packets(ctx,phase,front);
  ctx.restore();
}
