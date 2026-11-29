const drawRibbon = (() => {
  const tau = 2 * Math.PI;
  // Each station gives the two edges of the twisted strip, in drawing order.
  const stations = [
    [1125,533,1146,656], [1240,496,1262,613], [1370,473,1385,575],
    [1490,474,1500,567], [1570,493,1571,578], [1640,546,1626,603],
    [1682,610,1651,648], [1695,694,1661,700], [1677,785,1650,772],
    [1635,861,1609,838], [1557,911,1547,881], [1463,921,1464,886],
    [1360,905,1368,869], [1241,852,1258,818], [1106,769,1117,735],
    [951,665,964,620], [778,545,792,479], [600,427,616,364],
    [430,385,427,329], [278,389,262,340], [201,446,155,394],
    [151,529,101,468], [148,641,87,585], [188,722,114,697],
    [276,774,198,796], [399,785,331,849], [520,754,479,843],
    [657,697,624,816], [817,642,789,780], [932,602,928,747],
    [1040,555,1055,696]
  ];
  const steps = 20;
  const count = stations.length * steps;
  const edges = Array.from({length:count}, (_, i) => {
    const k = Math.floor(i / steps);
    const t = i / steps - k;
    const [a,b,c,d] = [-1,0,1,2].map(n => stations[(k+n+stations.length)%stations.length]);
    return b.map((v,j) => v + .5*t*((c[j]-a[j]) + t*((2*a[j]-5*v+4*c[j]-d[j]) + t*(3*v-3*c[j]+d[j]-a[j]))));
  });
  function edge(i) {
    return edges[(i % count + count) % count];
  }
  function vertex(i, v) {
    const [x,y,u,w] = edge(i);
    return [x+(u-x)*v, y+(w-y)*v];
  }
  function trace(ctx, start, end, coord, back = false) {
    const dir = start < end ? 1 : -1;
    for (let i=start; dir*(end-i)>=0; i+=dir) {
      const pt = coord(i);
      if (i===start && !back) ctx.moveTo(...pt);
      else ctx.lineTo(...pt);
    }
  }
  function fade(ctx, rgb, alpha, start=1000, end=1180, reverse=false) {
    const g = ctx.createLinearGradient(start,0,end,0);
    g.addColorStop(reverse ? 1 : 0, `rgba(${rgb},${alpha})`);
    g.addColorStop(reverse ? 0 : 1, `rgba(${rgb},0)`);
    return g;
  }
  function stroke(ctx, i0, i1, coords, color, width) {
    ctx.beginPath();
    trace(ctx,i0,i1,coords);
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  function sheet(ctx, i0, i1, lower, upper, fill) {
    ctx.beginPath();
    trace(ctx,i0,i1,i=>vertex(i,lower(i)));
    trace(ctx,i1,i0,i=>vertex(i,upper(i)),true);
    ctx.closePath();
    ctx.fillStyle=fill;
    ctx.fill();
  }
  function smooth(a,b,x) {
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  }
  function gaussian(x) { return Math.exp(-x*x); }
  function paintedSurface(width,height,paint) {
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');
    const pixels=ctx.createImageData(width,height);
    for(let y=0,k=0;y<height;y++) for(let x=0;x<width;x++,k+=4) paint(pixels.data,k,x,y);
    ctx.putImageData(pixels,0,0);
    return canvas;
  }
  const top=[], bottom=[];
  for(let i=23*steps;i<count+steps;i++) {
    const curr=edge(i),next=edge(i+1);
    for(const j of [0,2]) {
      const boundary=j===0?top:bottom;
      for(let x=Math.ceil(curr[j]);x<next[j];x++)
        boundary[x]=curr[j+1]+(next[j+1]-curr[j+1])*(x-curr[j])/(next[j]-curr[j]);
    }
  }
  const pearlFace=paintedSurface(1006,385,(out,k,px,py)=>{
    const x=px+178, y=py+475;
    const upper=top[x], lower=bottom[x];
    if(!(y>=upper-1 && y<=lower+1)) return;
    const v=(y-upper)/(lower-upper), u=(x-220)/900;
    const crease=v+.054*Math.sin(16*u+v*6)+.038*Math.sin(41*u-v*3)+.024*Math.sin(15*v-25*u);
    const fold=crease+.10*Math.sin(6.4*u+4*v)+.029*Math.sin(56*u+8*v);
    let tone=2.8*Math.sin(30*fold-8*u)+2.3*Math.cos(56*fold+10*u)+2*Math.sin(38*u+5*v);
    tone-=8*gaussian((crease-.31)/.095);
    const glintCenter=.405+.065*Math.sin(8*u+.4)+.024*Math.cos(27*u);
    const glintWidth=.024+.106*gaussian((x-495)/178)+.068*gaussian((x-626)/65);
    const gleam=(1-smooth(glintWidth,glintWidth+.034,Math.abs(fold-glintCenter)))*smooth(208,327,x);
    const lip=gaussian((fold-glintCenter-glintWidth-.033)/.024);
    const ridges=Math.sin(86*fold+1.8*Math.sin(12*u+7*v)+5*u);
    const veins=smooth(.2,.96,ridges)*smooth(.42,.59,v)*(1-smooth(.72,.88,v));
    const blue=gaussian((crease-(.731+.042*Math.sin(19*u)))/.019)*(.35+.65*Math.sin(10*u)**2);
    const pearl=Math.cos(24*fold+10*u)*gaussian((v-.58)/.28);
    tone+=gleam*(55-19*smooth(720,980,x))-9*lip+veins*9;
    const stratum=v+.041*Math.sin(13*u+v*3)+.021*Math.sin(21*u+v*7)+.007*Math.cos(48*u);
    const silver=gaussian((stratum-.55)/.009)+.66*gaussian((stratum-.628)/.014);
    const amethyst=gaussian((stratum-.603)/.018)*(.45+.55*Math.sin(u*11)**2);
    tone+=(27*silver-18*amethyst)*smooth(275,565,x);
    const bevel=gaussian((v-.021)/.022)*13-gaussian((v-.062)/.025)*7;
    const roll=v+.082*Math.sin(7*u)+.047*Math.sin(29*u+2*v);
    const reflection=gaussian((roll-.88)/(.025+.058*Math.sin(19*u)**4))*smooth(390,695,x);
    const amber=gaussian((roll-.67)/.12)*smooth(720,1045,x);
    const silverEdge=gaussian((roll-.808)/.017)*(.52+.48*Math.cos(21*u));
    tone+=22*silverEdge-21*reflection + 5*Math.sin(89*roll+u*19)*smooth(.46,.9,v);
    out[k]=205+tone+bevel-77*blue+3*pearl-49*reflection+12*amber;
    out[k+1]=215+tone+bevel-59*blue+pearl-9*amethyst-21*reflection-4*amber;
    out[k+2]=227+tone*.83+bevel-26*blue-2*pearl+4*amethyst+6*reflection-7*amber;
    const transmission=.81+.18*smooth(0,.12,v)-.16*smooth(.87,1,v);
    out[k+3]=255*transmission*smooth(upper-1,upper+.4,y)*(1-smooth(lower-.4,lower+1,y))*(1-smooth(1028,1170,x));
  });
  function pearl(ctx,p,a,b) {
    if(a<24*steps) {
      sheet(ctx,a,b,()=>0,()=>1,fade(ctx,'204,215,228',.96,1067,1163));
      for(const [v,w,rgb,op] of [[.06,.023,'245,249,254',.69],[.105,.013,'164,178,197',.33],[.84,.016,'236,245,249',.40]]) {
        sheet(ctx,a,b,i=>v+.023*Math.sin(i*.02+p)-w,i=>v+.023*Math.sin(i*.02+p)+w,fade(ctx,rgb,op));
      }
      return;
    }
    ctx.save();
    ctx.beginPath();
    trace(ctx,a,b,i=>vertex(i,0));trace(ctx,b,a,i=>vertex(i,1),true);ctx.closePath();ctx.clip();
    ctx.drawImage(pearlFace,178,475);
    const ridge=i=>.54+.065*Math.sin(i*.042+.5*Math.sin(p))+.035*Math.cos(i*.11-p);
    const flare=ctx.createLinearGradient(248,0,1030,0);
    [[0,0],[.22,.65],[.44,.86],[.59,.17],[.81,.74],[1,0]].forEach(([s,v])=>flare.addColorStop(s,'rgba(255,255,255,'+v+')'));
    sheet(ctx,a,b,i=>ridge(i)-.006,i=>ridge(i)+.024*Math.sin(i*.037+p)**2,flare);
    ctx.restore();
  }
  const foil=paintedSurface(475,126,(out,k,x,y)=>{
    const u=x/474;
    const swell=Math.sin(Math.PI*u)**.73;
    const width=swell*(.47-.255*u)*(.92+.16*Math.sin(17*u)+.13*Math.sin(34*u-.5));
    const middle=.473+.052*Math.sin(11*u)*swell+.025*Math.sin(26*u);
    const v=(y/125-middle)/Math.max(.002,width);
    const ripple=.048*Math.sin(39*u+3*v)+.062*Math.sin(19*u-7*v);
    const rim=Math.abs(v+ripple);
    if(rim>1.04) return;
    const fluid=v+.22*Math.sin(12.4*u-3.2*v)+.14*Math.sin(26*u+4.3*v)+.048*Math.sin(53*u-8*v);
    const stream=Math.sin(16.2*fluid+8*u)+.4*Math.sin(27*fluid-13*u);
    const island=smooth(-.32,.02,stream);
    const outline=gaussian((stream+.225)/.088)*(.42+.58*Math.sin(17*u+2*v)**2);
    const hue=15*u+4*fluid+.65*Math.cos(8*u-3*v);
    const shade=.85+.30*Math.sin(8*u-3*v);
    const ice=3*Math.sin(20*fluid+7*u);
    const edgeInk=smooth(.91,.99,rim);
    out[k]=221+ice-island*shade*(43+29*Math.cos(hue)) - outline*56-edgeInk*32;
    out[k+1]=231+ice-island*shade*(32+31*Math.sin(hue+.3)) - outline*49-edgeInk*32;
    out[k+2]=243+ice-island*shade*(11+19*Math.cos(hue+.7)) - outline*36-edgeInk*26;
    out[k+3]=244*(1-smooth(.98,1.025,rim));
  });
  function opal(ctx,x,y,tipX,tipY,width,p) {
    const dx=tipX-x,dy=tipY-y,length=Math.hypot(dx,dy);
    ctx.save();
    ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx)+.004*Math.sin(p));
    ctx.drawImage(foil,0,-width*.49,length,width);
    ctx.restore();
  }
  function truss(ctx,p) {
    const start=-37, end=15*steps+3;
    const twist=(i,v)=>v+Math.sin(Math.PI*v)*(.042*Math.sin(i*.027+v*5+p)+.022*Math.sin(i*.072-v*4));
    const ink=fade(ctx,'36,73,192',.91,1010,1163,true);
    const rails=[[0,3.6],[.09,2.1],[.42,4.8],[.48,2.3],[.84,2],[.92,1.3],[1,4.3]];
    rails.forEach(([v,w],j)=>{
      const center=i=>twist(i,v);
      const half=i=>{
        const [x,y,u,z]=edge(i);
        return w*(.51+.26*Math.sin(i*.023+j+p)+.21*Math.cos(i*.071+j*2))/Math.hypot(x-u,y-z);
      };
      stroke(ctx,start,end,i=>vertex(i,center(i)),fade(ctx,'70,120,250',.20,1000,1160,true),w+3.7);
      sheet(ctx,start,end,i=>center(i)-half(i),i=>center(i)+half(i),fade(ctx,j%2?'48,88,201':'27,68,198',.96,1010,1150,true));
      if(j===0||j===2||j===6)
        stroke(ctx,start,end,i=>vertex(i,center(i)-half(i)),fade(ctx,'94,138,251',.86,1020,1155,true),1);
    });
    const spacing=19;
    const shift=(p/tau)*spacing*2;
    const at=(sample,v)=>{
      const i=Math.floor(sample), f=sample-i, a=vertex(i,v), b=vertex(i+1,v);
      return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
    };
    const visibility=i=>{
      const k=Math.max(0,Math.min(1,(i-start)/20,(end-i)/26));
      return k*k*(3-2*k);
    };
    for(let j=-5;j<18;j++) {
      const i=j*spacing+shift;
      if(i<start || i>end) continue;
      const slant=1.7+2.3*Math.sin(i*.033+p);
      const a=at(i,0), b=at(i+slant,1);
      ctx.strokeStyle=ink; ctx.lineWidth=2.8+.75*Math.cos(i*.04);
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b);
      ctx.moveTo(...at(i+1.05,.11)); ctx.lineTo(...at(i+slant+1.05,.91));
      if(j%2===0) {
        ctx.moveTo(...at(i,.97)); ctx.lineTo(...at(i+spacing, .045));
        ctx.moveTo(...at(i+.8,.90));ctx.lineTo(...at(i+spacing*.60,.43));
      } else {
        ctx.moveTo(...at(i+1.4,.13));ctx.lineTo(...at(i+spacing*.65,.47));
      }
      ctx.stroke();
      const glow=.5+.5*Math.cos(tau*((i/count)*5-p/tau));
      if (glow>.75) {
        ctx.strokeStyle=`rgba(107,247,255,${(glow-.75)*3.5*visibility(i)})`;ctx.lineWidth=5;
        ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
      }
    }
    for(const [offset,power,radius] of [[.153,1,152],[.607,.35,59],[.882,.25,38]]) {
      const i=start+((offset+p/tau)%1)*(end-start);
      const [x,y]=at(i,.50);
      ctx.save();ctx.globalAlpha*=visibility(i)*power;
      const g=ctx.createRadialGradient(x,y,2,x,y,radius);
      g.addColorStop(0,'rgba(46,222,250,.61)');g.addColorStop(.52,'rgba(88,211,236,.38)');g.addColorStop(1,'rgba(58,207,246,0)');
      ctx.beginPath();
      trace(ctx,-25,25,n=>at(i+n,-.014));
      trace(ctx,25,-25,n=>at(i+n,1.014),true);
      ctx.closePath();ctx.fillStyle=g;ctx.fill();
      ctx.translate(x,y);ctx.rotate(Math.PI/4);
      ctx.shadowColor='#57f0ff';ctx.shadowBlur=7;ctx.fillStyle='#38dbea';
      ctx.fillRect(-4,-4,8,8);ctx.fillStyle='#f1ffff';ctx.fillRect(-2,-2,4,4);ctx.restore();
    }
  }
  function filaments(ctx,p,a,b) {
    for(let j=0;j<3;j++) {
      const curve=i=>{
        const [x,y]=vertex(i,.5), prev=vertex(i-1,.5), next=vertex(i+1,.5);
        const dx=next[0]-prev[0], dy=next[1]-prev[1], len=Math.hypot(dx,dy);
        const ph=tau*(i/count*(j===1?4:3))+p+[.4,2.27,4.5][j];
        const [ax,ay,bx,by]=edge(i);
        const frontReach=i>=24*steps ? 1-.70*smooth(450,730,x) : 1;
        const r=Math.hypot(ax-bx,ay-by)*.50+(j===1?45:38)*frontReach;
        return [x-dy/len*Math.cos(ph)*r+dx/len*Math.sin(ph)*21,
          y+dx/len*Math.cos(ph)*r+dy/len*Math.sin(ph)*21];
      };
      const center=[];
      for(let i=a-1;i<=b+1;i++) center.push(curve(i));
      const cords=[];
      for(let i=a;i<=b;i++) {
        const k=i-a,[x,y]=center[k+1];
        const dx=center[k+2][0]-center[k][0],dy=center[k+2][1]-center[k][1],len=Math.hypot(dx,dy);
        const glass=1-smooth(1010,1180,x);
        const thick=1.95+glass*(.42+3.7*(.5+.5*Math.sin(i*.035+j*2+p)));
        cords.push([x,y,-dy/len*thick,dx/len*thick]);
      }
      const offset=(i,d)=>{
        const [x,y,nx,ny]=cords[i-a];
        return [x+d*nx,y+d*ny];
      };
      const glint=fade(ctx,'255,255,255',.96,990,1165);
      const silver=ctx.createLinearGradient(970,0,1190,0);
      silver.addColorStop(0,'#c7d2de');silver.addColorStop(.46,'#cbd9e5');silver.addColorStop(1,'#3152be');
      ctx.beginPath();trace(ctx,a,b,i=>offset(i,-.5));trace(ctx,b,a,i=>offset(i,.5),true);
      ctx.closePath();ctx.fillStyle=silver;ctx.fill();
      ctx.beginPath();trace(ctx,a,b,i=>offset(i,-.36));trace(ctx,b,a,i=>offset(i,-.03),true);
      ctx.closePath();ctx.fillStyle=glint;ctx.fill();
      stroke(ctx,a,b,i=>offset(i,.43),fade(ctx,'151,168,189',.55,1000,1155),.7);
    }
  }
  return function drawRibbon(ctx, phase, front) {
    const p=phase*tau;
    ctx.save();
    ctx.beginPath();ctx.rect(75,0,1660,1080);ctx.clip();
    if(!front) {
      ctx.save();
      const cuts=[[1208,530,490,7],[1615,656,120,10],[1610,745,111,7],[1563,837,136,6]];
      ctx.beginPath();ctx.rect(0,0,1920,1080);
      cuts.forEach(c=>ctx.rect(...c));ctx.clip('evenodd');
      truss(ctx,p);
      ctx.restore();
      ctx.save();ctx.beginPath();cuts.forEach(c=>ctx.rect(...c));ctx.clip();ctx.translate(8,0);
      truss(ctx,p);ctx.restore();
      pearl(ctx,p,13*steps,24*steps);
      filaments(ctx,p,0,24*steps);
      opal(ctx,627,669,207,540,110,p);
      opal(ctx,749,711,487,910,123,p+.3);
      opal(ctx,800,696,1153,918,130,p+.9);
      opal(ctx,873,663,1102,349,57,p+.5);
      [[385,277,11,-.08],[354,908,9,-.18],[404,847,12,.59],
        [1041,739,9,-.29],[1089,823,13,-.79],[214,391,8,.61]].forEach(([x,y,r,tilt],j)=>{
        ctx.save();
        ctx.translate(x+3*Math.sin(p+j),y+2*Math.cos(p+j));ctx.rotate(tilt+.16*Math.sin(p+j));
        const drop=ctx.createLinearGradient(0,-4,0,4);
        drop.addColorStop(0,'#bac8d4');drop.addColorStop(.46,'#fff');drop.addColorStop(1,'#cbd5dd');
        ctx.beginPath();ctx.moveTo(-r,2);ctx.bezierCurveTo(-r+1,-4,0,-5,r,-2);
        ctx.quadraticCurveTo(r*.4,5,-r,2);ctx.fillStyle=drop;ctx.fill();ctx.restore();
      });
    } else {
      pearl(ctx,p,24*steps,count+steps);
      opal(ctx,976,676,1147,558,44,p);
      filaments(ctx,p,24*steps,count);
    }
    ctx.restore();
  };
})();
