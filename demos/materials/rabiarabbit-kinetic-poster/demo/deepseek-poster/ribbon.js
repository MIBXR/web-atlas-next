window.drawRibbon = (() => {
  const tau = Math.PI * 2;
  const segments = [
    [936,586, 772,505, 570,345, 358,358],
    [358,358, 190,368, 86,449, 77,553],
    [77,553, 68,670, 268,740, 461,728],
    [461,728, 654,716, 794,660, 936,586],
    [936,586, 1091,505, 1170,572, 1300,637],
    [1300,637, 1430,702, 1665,622, 1682,672],
    [1682,672, 1700,735, 1504,796, 1371,760],
    [1371,760, 1238,724, 1093,664, 936,586]
  ];
  const subdivisions = 32;
  const spine = [];
  let length = 0;
  for (let i = 0; i <= segments.length * subdivisions; i++) {
    const s = Math.min(7, Math.floor(i / subdivisions));
    const t = i / subdivisions - s, r = 1 - t;
    const p = segments[s];
    const x = r**3*p[0] + 3*r*r*t*p[2] + 3*r*t*t*p[4] + t**3*p[6];
    const y = r**3*p[1] + 3*r*r*t*p[3] + 3*r*t*t*p[5] + t**3*p[7];
    const dx = r*r*(p[2]-p[0]) + 2*r*t*(p[4]-p[2]) + t*t*(p[6]-p[4]);
    const dy = r*r*(p[3]-p[1]) + 2*r*t*(p[5]-p[3]) + t*t*(p[7]-p[5]);
    const norm = Math.hypot(dx, dy);
    if (i) length += Math.hypot(x-spine[i-1].x, y-spine[i-1].y);
    spine.push({x, y, tx:dx/norm, ty:dy/norm, length});
  }
  const palette = [
    [0, 47,86,139], [.055, 150,200,222], [.14, 236,250,255],
    [.25, 167,195,222], [.38, 201,211,237], [.52, 248,249,251],
    [.64, 203,230,241], [.77, 130,172,205], [.865, 93,118,165],
    [.94, 196,195,219], [1, 236,225,205]
  ];
  function pearl(v, x, alpha) {
    const w = Math.max(0, Math.min(1, v + .105 * Math.sin(x*.007+v*3.4) * Math.sin(v*Math.PI)));
    let j = 1;
    while (j < palette.length-1 && w > palette[j][0]) j++;
    const a = palette[j-1], b = palette[j], t = (w-a[0])/(b[0]-a[0]);
    return 'rgba('+[1,2,3].map(k=>Math.round(a[k]+(b[k]-a[k])*t)).join(',')+','+alpha+')';
  }
  function gradient(ctx, stops) {
    const g = ctx.createLinearGradient(0,0,1750,0);
    for (const [x, color] of stops) g.addColorStop(x/1750, color);
    return g;
  }
  const sheen = document.createElement('canvas');
  sheen.width=1200;
  sheen.height=525;
  const silk=sheen.getContext('2d');
  silk.translate(0,-280);
  const fade=gradient(silk,[[0,.76],[90,.92],[310,.82],[520,.80],[690,.83],
    [810,.69],[910,.42],[1040,.12],[1200,0],[1750,0]].map(([x,a])=>[x,'rgba(0,0,0,'+a+')']));
  const tones=spine.map(p=>{
    const gloss=.20+.075*Math.sin(p.length*.005);
    const positions=[0,.04,.085,.14,.18,.25,.32,.39,.47,.56,.64,.72,.80,.865,.91,.96,1,
      gloss-.021,gloss,gloss+.016].sort((a,b)=>a-b);
    return positions.map(v=>[v,v===gloss?'#f7fdff':pearl(v,p.x,1)]);
  });
  function drawSilk(ctx,frames,lo,hi) {
    silk.clearRect(0,280,1200,525);
    for (let i=lo;i<hi;i++) {
      const a=frames[i], b=frames[i+1];
      if (Math.min(a.x,b.x)>1240) continue;
      const dx=b.x-a.x, dy=b.y-a.y, n=Math.hypot(dx,dy);
      const tx=dx/n, ty=dy/n, nx=-ty, ny=tx;
      const half=((a.ux+b.ux)*nx+(a.uy+b.uy)*ny)*.5;
      const x=(a.x+b.x)*.5, y=(a.y+b.y)*.5;
      const g=silk.createLinearGradient(x+nx*half,y+ny*half,x-nx*half,y-ny*half);
      for (const [v,color] of tones[i]) g.addColorStop(v,color);
      const overlap=i===lo?0:.85;
      silk.fillStyle=g;
      silk.beginPath();
      silk.moveTo(a.x+a.ux-tx*overlap,a.y+a.uy-ty*overlap);
      silk.lineTo(b.x+b.ux+tx*.85,b.y+b.uy+ty*.85);
      silk.lineTo(b.x-b.ux+tx*.85,b.y-b.uy+ty*.85);
      silk.lineTo(a.x-a.ux-tx*overlap,a.y-a.uy-ty*overlap);
      silk.closePath();
      silk.fill();
    }
    silk.globalCompositeOperation='destination-in';
    silk.fillStyle=fade;
    silk.fillRect(0,280,1200,525);
    silk.globalCompositeOperation='source-over';
    ctx.drawImage(sheen,0,280);
  }
  const materials = new WeakMap();
  function material(ctx) {
    if (materials.has(ctx)) return materials.get(ctx);
    const wire = (rgb, opacity, left=0.04) => gradient(ctx, [
      [0,left],[640,left],[775, .12],[915, opacity*.6],[1100,opacity],[1750,opacity]
    ].map(([x,a])=>[x,'rgba('+rgb+','+a+')']));
    const m = {
      blue:wire('13,65,169',.96), ice:wire('25,146,198',.86),
      gold:wire('158,107,48',.96), back:wire('60,128,181',.34),
      rib:wire('50,112,171',.45,0), meridian:wire('38,83,152',.79,0),
      welts:gradient(ctx,[[0,'#6b9cb9'],[280,'#ecf7ff'],[500,'#6688b2'],[790,'#b5c9ce'],[955,'#3260a3'],[1400,'#284883'],[1750,'#3c79a2']]),
      rim:gradient(ctx,[[0,'#dffcff'],[430,'#ffffff'],[725,'#f4f8fd'],[970,'#3d89bb'],[1250,'#146eac'],[1750,'#6aafc6']])
    };
    materials.set(ctx,m);
    return m;
  }
  function rail(ctx, frames, lo, hi, angle, stroke, weight) {
    const c = Math.cos(angle), s = Math.sin(angle);
    ctx.beginPath();
    for (let i=lo; i<=hi; i++) {
      const p = frames[i];
      const x = p.x+p.ux*c+p.vx*s, y=p.y+p.uy*c+p.vy*s;
      if (i===lo) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.lineWidth=weight;
    ctx.strokeStyle=stroke;
    ctx.stroke();
  }
  function section(ctx, frames, lo, hi, phase) {
    const m = material(ctx);
    ctx.save();
    ctx.lineCap='round';
    ctx.lineJoin='round';
    for (let k=1; k<12; k++) {
      rail(ctx,frames,lo,hi,Math.PI + k*Math.PI/12, m.back, k===6 ? 1.25 : .65);
    }
    for (let i=lo; i<=hi; i++) {
      const p = frames[i];
      if (p.x<780 || i%3) continue;
      const major = i%12===0;
      const ring = new Path2D();
      for (let j=0;j<=32;j++) {
        const a=tau*j/32, c=Math.cos(a), s=Math.sin(a);
        const x=p.x+p.ux*c+p.vx*s, y=p.y+p.uy*c+p.vy*s;
        if(j===0) ring.moveTo(x,y); else ring.lineTo(x,y);
      }
      ctx.strokeStyle=major?m.meridian:m.rib;
      ctx.lineWidth=major?1.25:.75;
      ctx.stroke(ring);
    }
    drawSilk(ctx,frames,lo,hi);
    rail(ctx,frames,lo,hi,0,m.welts,1.5);
    rail(ctx,frames,lo,hi,Math.PI,m.rim,2.2);
    for (let k=1;k<15;k++) {
      const a=Math.PI*k/15;
      const stroke=k===3||k===13?m.gold:k%3===0?m.ice:m.blue;
      rail(ctx,frames,lo,hi,a,stroke,k===3||k===9?1.8:k%2===0?.78:1.05);
    }
    for (let k=0;k<6;k++) {
      const angle=[.12,.47,1.22,2.14,2.83,3.06][k], c=Math.cos(angle), s=Math.sin(angle);
      const isGold=k===1||k===4;
      const pulse=(phase/tau + k*.157)%1;
      for (let i=lo+1;i<=hi;i++) {
        const p=frames[i], prev=frames[i-1];
        const h=(p.distance*3 - pulse + 2)%1;
        if (h>.072 || (h>.014 && h<.025)) continue;
        const intensity=h<=.014?1:Math.sin((h-.025)/.047*Math.PI)**.75;
        ctx.strokeStyle=isGold?'rgba(223,152,65,'+intensity+')':'rgba(39,214,241,'+intensity+')';
        ctx.lineWidth=h<=.014?4:2.7;
        ctx.beginPath();
        ctx.moveTo(prev.x+prev.ux*c+prev.vx*s,prev.y+prev.uy*c+prev.vy*s);
        ctx.lineTo(p.x+p.ux*c+p.vx*s,p.y+p.uy*c+p.vy*s);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function legRibbon(ctx,frames,phase) {
    const start=frames[72], end=frames[114];
    const joints=[
      [start.x,start.y,start.x+35,start.y+58,263,776,358,811],
      [358,811,453,846,end.x-95,end.y+49,end.x,end.y]
    ];
    const edges=[];
    for (let i=0;i<=64;i++) {
      const j=Math.min(1,Math.floor(i/32)), t=i/32-j, r=1-t, u=i/64;
      const p=joints[j], weight=Math.sin(Math.PI*u);
      const x=r**3*p[0]+3*r*r*t*p[2]+3*r*t*t*p[4]+t**3*p[6];
      const y=r**3*p[1]+3*r*r*t*p[3]+3*r*t*t*p[5]+t**3*p[7]+5*weight*Math.sin(phase+tau*u);
      const dx=r*r*(p[2]-p[0])+2*r*t*(p[4]-p[2])+t*t*(p[6]-p[4]);
      const dy=r*r*(p[3]-p[1])+2*r*t*(p[5]-p[3])+t*t*(p[7]-p[5]);
      const width=weight*(7+2*Math.cos(2*tau*u+.4*Math.sin(phase)))/Math.hypot(dx,dy);
      edges.push({x,y,ox:-dy*width,oy:dx*width});
    }
    ctx.save();
    for (const [a,b,color] of [[-1,1,'rgba(95,157,189,.51)'],[-.81,.87,'rgba(193,226,239,.83)'],
      [-.45,.23,'rgba(232,240,251,.92)'],[.55,.69,'rgba(255,255,255,.90)']]) {
      ctx.beginPath();
      for (let i=0;i<edges.length;i++) {
        const p=edges[i], x=p.x+p.ox*a, y=p.y+p.oy*a;
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      for (let i=edges.length-1;i>=0;i--) {
        const p=edges[i];
        ctx.lineTo(p.x+p.ox*b,p.y+p.oy*b);
      }
      ctx.closePath();
      ctx.fillStyle=color;
      ctx.fill();
    }
    ctx.restore();
  }
  return function drawRibbon(backCtx,frontCtx,phase) {
    const frames=spine.map(p=>{
      const q=p.length/length*tau, nx=-p.ty, ny=p.tx;
      const x=p.x + 4*Math.sin(2*q+phase);
      const y=p.y + 7*Math.sin(2*q-phase+.3)+3*Math.sin(5*q+phase);
      const roll=2*q+.22*Math.sin(phase-q)+.21;
      const right=Math.max(0,Math.min(1,(p.x-750)/400));
      const breadth=(58-20*right)*(.34+.66*Math.abs(Math.cos(roll)));
      const shear=28*Math.sin(roll);
      const depth=(10+11*right)*(.55+.45*Math.cos(q-1)**2);
      return {x,y,ux:nx*breadth+p.tx*shear,uy:ny*breadth+p.ty*shear,
        vx:p.tx*depth+nx*4,vy:p.ty*depth+ny*4-depth*.46,distance:p.length/length};
    });
    legRibbon(backCtx,frames,phase);
    section(backCtx,frames,192,256,phase);
    section(backCtx,frames,0,78,phase);
    section(backCtx,frames,148,192,phase);
    section(frontCtx,frames,78,148,phase);
  };
})();
