// Cross sections follow a periodic cubic B-spline in poster coordinates and camera depth.
window.abyssalCurrent = (() => {
  const tau = 2 * Math.PI;
  // Stage x/y, depth toward the viewer, half beam and bank angle.
  const knots = [
    [180,533,-37,54,.65], [106,651,38,58,.70], [153,772,95,64,.39],
    [274,819,141,87,-.16], [418,793,165,83,-.66], [578,715,145,74,-.47],
    [739,644,120,69,.08], [896,600,94,56,.64], [1049,573,65,53,.99],
    [1210,588,40,59,.51], [1362,666,12,78,-.27], [1464,675,-22,85,-.96],
    [1558,613,-67,79,-.93], [1628,511,-100,79,-.36], [1650,401,-122,62,.32],
    [1590,302,-141,47,.83], [1451,300,-151,52,1.15], [1302,376,-156,57,.56],
    [1170,461,-139,64,-.43], [1062,479,-125,66,-.65], [916,449,-133,58,.18],
    [776,398,-132,55,.90], [585,340,-116,58,1.03], [404,356,-100,69,.44],
    [266,421,-82,66,-.15], [217,483,-66,57,.37]
  ];
  const steps = 12, count = knots.length * steps;
  const focal = 1550, cx = 896, cy = 540;
  function smooth(a,b,x) {
    const t = Math.max(0, Math.min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  }
  const bed = Array.from({length:count}, (_,i) => {
    const span = Math.floor(i/steps), t = i/steps-span, r = 1-t;
    const weights = [r*r*r, 4-6*t*t+3*t*t*t, 4-6*r*r+3*r*r*r, t*t*t];
    const [x,y,z,width,bank] = knots[span].map((_,k) => weights.reduce((sum,w,j) =>
      sum+w*knots[(span+j-1+knots.length)%knots.length][k]/6, 0));
    const distance = 1-z/focal;
    return {x:(x-cx)*distance, y:(y-cy)*distance, z, width, bank};
  });
  let length = 0;
  for (let i=0;i<count;i++) {
    const p=bed[i], prev=bed[(i+count-1)%count], next=bed[(i+1)%count];
    const dx=next.x-prev.x, dy=next.y-prev.y, dz=next.z-prev.z;
    const xy=Math.hypot(dx,dy), speed=Math.hypot(xy,dz);
    p.nx=-dy/xy; p.ny=dx/xy;
    p.bx=-dx/xy*dz/speed; p.by=-dy/xy*dz/speed; p.bz=xy/speed;
    p.distance=length;
    length+=Math.hypot(next.x-p.x,next.y-p.y,next.z-p.z);
    const station=i/steps+(i<20*steps ? knots.length : 0);
    p.wet=smooth(23.6,27.6,station)*(1-smooth(knots.length+8.45,knots.length+11.75,station));
  }
  const waterStart=23*steps, waterEnd=(knots.length+12)*steps;
  const wireStart=8*steps, wireEnd=(knots.length+2)*steps;
  // The rear ducts and the water use the same two rotated section axes.
  function frame(phase) {
    const sections=bed.map(p => {
      const a=tau*p.distance/length, surge=Math.sin(3*a-phase);
      const roll=p.bank+.074*Math.sin(2*a+phase)+.034*p.wet*Math.sin(7*a-2*phase);
      const sin=Math.sin(roll), cos=Math.cos(roll);
      const w=p.width*(1+.036*p.wet*surge), h=p.width*(.23+.065*Math.cos(2*a));
      const lift=(1+2.6*p.wet)*surge+1.1*p.wet*Math.sin(9*a-2*phase);
      return {
        x:p.x+lift*p.nx, y:p.y+lift*p.ny, z:p.z,
        wx:w*(p.nx*cos+p.bx*sin), wy:w*(p.ny*cos+p.by*sin), wz:w*p.bz*sin,
        hx:h*(p.bx*cos-p.nx*sin), hy:h*(p.by*cos-p.ny*sin), hz:h*p.bz*cos,
        u:p.distance/length, wet:p.wet, normalX:p.nx, normalY:p.ny
      };
    });
    return i=>sections[(i%count+count)%count];
  }
  function project(s,v,h) {
    const k=focal/(focal-s.z-v*s.wz-h*s.hz);
    return [cx+(s.x+v*s.wx+h*s.hx)*k,cy+(s.y+v*s.wy+h*s.hy)*k];
  }

  const marks=[];
  let section=wireStart;
  for (let d=bed[wireStart].distance;section<wireEnd;d+=36) {
    const distance=i=>bed[i%count].distance+Math.floor(i/count)*length;
    while(section<wireEnd && distance(section+1)<d) section++;
    if(section<wireEnd) marks.push(section+(d-distance(section))/(distance(section+1)-distance(section)));
  }

  function drawDucts(ctx,at,phase) {
    function point(i,v,h) {
      const j=Math.floor(i), f=i-j, p=project(at(j),v,h);
      if (!f) return p;
      const q=project(at(j+1),v,h);
      return [p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1])];
    }
    function segment(path,a,b) {path.moveTo(...a);path.lineTo(...b);}
    function stroke(path,ink,width) {ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke(path);}
    ctx.save();
    ctx.lineJoin='round';
    const bores=[[-1,-.11],[.11,1]];
    const cover=i=>1-at(Math.round(i)).wet;
    // Short rail runs shade the two material transitions by distance around the orbit.
    for(let i=wireStart;i<wireEnd;) {
      const end=cover(i)===1 ? Math.min(i+6,wireEnd) : i+1;
      ctx.globalAlpha=(cover(i)+cover(end))*.5;
      if(ctx.globalAlpha>0) {
        function rail(v,h) {
          const path=new Path2D();path.moveTo(...point(i,v,h));
          for(let j=i+1;j<=end;j++) path.lineTo(...point(j,v,h));
          return path;
        }
        for(const [lo,hi] of bores) {
          const mid=(lo+hi)*.5;
          const wall=rail(lo,-.85);
          for(let j=end;j>=i;j--) wall.lineTo(...point(j,lo,.78));
          wall.closePath();ctx.fillStyle='rgba(45,90,173,.15)';ctx.fill(wall);
          for(const v of [lo,hi]) stroke(rail(v,-.85),'#527bb6',1.35);
          stroke(rail(mid,-.85),'#80a8d8',.9);
          for(const v of [lo,hi]) {
            const outside=Math.abs(v)===1;
            const edge=rail(v,.78);
            stroke(edge,outside?'#173e9d':'#3865ad',outside?3.35:2.15);
            stroke(rail(v+(mid-v)*.085,.84),'#a3d9f9',1.25);
          }
          stroke(rail(mid,.78),'#508ece',1.15);
        }
      }
      i=end;
    }

    for(let j=0;j<marks.length;j++) {
      const i=marks[j], next=marks[j+1];
      ctx.globalAlpha=cover(i);
      if(ctx.globalAlpha<.012) continue;
      const far=new Path2D(), near=new Path2D(), gussets=new Path2D(), dials=new Path2D();
      for(const [lo,hi] of bores) {
        const mid=(lo+hi)*.5, a=point(i,lo,.78), b=point(i,hi,.78);
        const c=point(i,hi,-.85), d=point(i,lo,-.85);
        far.moveTo(...a);far.lineTo(...d);far.lineTo(...c);far.lineTo(...b);
        segment(near,a,b);
        if(next!==undefined) {
          segment(gussets,point(i,j%2 ? lo:hi,-.85),point(next,j%2 ? hi:lo,.78));
          if(j%4===0) segment(gussets,point(i,mid,.78),point(next,mid,-.85));
        }
        if(j%3===0) {
          segment(dials,point(i-.26,mid,.81),point(i+.26,mid,.81));
          const foot=point(i,Math.abs(lo)===1?lo:hi,.8);
          ctx.fillStyle='#2755a5';ctx.fillRect(foot[0]-1.8,foot[1]-1.8,3.6,3.6);
        }
      }
      if(j%3===0) segment(near,point(i,-.11,.26),point(i,.11,.26));
      stroke(gussets,'#7e9abb',.86); stroke(far,'#658bb9',1.05);
      stroke(near,j%3===0?'#254c98':'#446cac',j%3===0?1.85:1.12);
      stroke(dials,'#edfaff',1.65);
    }

    // Each packet travels in its own bore, with a longer dim tail and a short ice-white head.
    for(const [lane,offset,direction] of [[-.58,.45,1],[.62,.70,-1],[-.38,.88,1]]) {
      const center=((offset+direction*phase/tau+1)%1)*length;
      for(let i=wireStart;i<wireEnd;i++) {
        const s=at(i), dist=((s.u*length-center+1.5*length)%length)-.5*length;
        const lag=-dist*direction;
        if(lag < -10 || lag>155) continue;
        const intensity=lag<0 ? 1+lag/10 : (1-lag/155)**2;
        ctx.globalAlpha=(1-s.wet)*intensity;
        const path=new Path2D();segment(path,point(i,lane,.82),point(i+1,lane,.82));
        stroke(path,'#83bdf6',9);stroke(path,'#2c69de',4.8);
        if(lag<48) stroke(path,'#f1fbff',2.1);
      }
      for(const i of marks) {
        const s=at(Math.round(i));
        const delta=((s.u*length-center+1.5*length)%length)-.5*length;
        const glow=Math.max(0,1-Math.abs(delta)/52)*(1-s.wet);
        if(glow<.05) continue;
        ctx.globalAlpha=glow;
        const collar=new Path2D(), side=Math.sign(lane);
        collar.moveTo(...point(i,.97*side,-.85));collar.lineTo(...point(i,.97*side,.78));
        collar.lineTo(...point(i,.13*side,.78));
        stroke(collar,'#68acfa',5.8);stroke(collar,'#e7f9ff',1.7);
      }
    }
    ctx.restore();
  }

  const water=createCurrentWater({start:waterStart,end:waterEnd,count,steps,project});
  return {frame,drawDucts,drawWater:water.draw,bounds:water.bounds};
})();
