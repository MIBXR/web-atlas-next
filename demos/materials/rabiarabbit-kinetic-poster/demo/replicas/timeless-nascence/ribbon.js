// Poster coordinates sampled by the foreground glass, including its maximum refraction offset.
const ribbonRefraction = {x:112, y:408, width:1216, height:528};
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
  function smooth(a,b,x) {
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return t*t*t*(10+t*(6*t-15));
  }
  function wrap(i) {
    if (i>=0 && i<count) return i;
    return (i%count+count)%count;
  }
  function spline(a,b,c,d,t) {
    const bend=-a+3*b-3*c+d;
    const cubic=b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*bend));
    // Match the second difference at each station while retaining its Catmull–Rom tangent.
    return cubic+.5*bend*t*t*(1-t)*(1-t)*(1-2*t);
  }
  const base=Array.from({length:count},(_,i)=>{
    const k=Math.floor(i/steps), t=(i%steps)/steps;
    const [a,b,c,d]=[-1,0,1,2].map(j=>stations[(k+j+stations.length)%stations.length]);
    return b.map((v,n)=>spline(a[n],v,c[n],d[n],t));
  });
  const orbit=base.map(([ax,ay,bx,by],i)=>{
    const a=base[wrap(i-1)], b=base[wrap(i+1)];
    const dx=b[0]+b[2]-a[0]-a[2], dy=b[1]+b[3]-a[1]-a[3];
    const len=Math.hypot(dx,dy), width=Math.hypot(bx-ax,by-ay);
    const blue=smooth(980,1240,(ax+bx)*.5);
    return {nx:-dy/len,ny:dx/len,wx:(bx-ax)/width,wy:(by-ay)/width,
      swell:5-1.8*blue,ripple:2.2*(1-.6*blue)};
  });
  const edges=base.map(row=>row.slice());
  let fieldPhase;
  function updateField(p) {
    if (fieldPhase===p) return;
    fieldPhase=p;
    for (let i=0;i<count;i++) {
      const s=tau*i/count, rail=orbit[i], a=base[i], e=edges[i];
      const wave=rail.swell*Math.sin(3*s-2*p)+rail.ripple*.85*Math.sin(11*s-3*p);
      const spread=rail.ripple*.85*Math.sin(15*s-3*p+.7);
      const dx=rail.nx*wave, dy=rail.ny*wave;
      e[0]=a[0]+dx-rail.wx*spread; e[1]=a[1]+dy-rail.wy*spread;
      e[2]=a[2]+dx+rail.wx*spread; e[3]=a[3]+dy+rail.wy*spread;
    }
  }
  function edge(i,p) {
    updateField(p);
    return edges[wrap(i)];
  }
  function vertex(i,v,p) {
    const k=Math.floor(i), t=i-k, b=edge(k,p);
    if (!t) return [b[0]+(b[2]-b[0])*v,b[1]+(b[3]-b[1])*v];
    const a=edge(k-1,p), c=edge(k+1,p), d=edge(k+2,p);
    const along=n=>spline(a[n],b[n],c[n],d[n],t);
    const x=along(0), y=along(1);
    return [x+(along(2)-x)*v,y+(along(3)-y)*v];
  }

  const trussStart = -2.4 * steps, trussEnd = 15 * steps;
  const waveLap = 17.5 * steps, waveOrigin = 6.55 * steps;

  function pulse(i, p) {
    const s = ((i + count / 2) % count + count) % count - count / 2;
    const reach = smooth(-100, -10, s) * (1 - smooth(14 * steps, trussEnd, s));
    if (!reach) return 0;
    const turn = (s - waveOrigin) / waveLap + 6 * p / tau;
    const d = turn - Math.round(turn), e = turn - .5 - Math.round(turn - .5);
    const crest = x => Math.exp(-((x / (x < 0 ? .033 : .067)) ** 2));
    const returnStrength = 1 - .55 * smooth(7.4 * steps, 9.6 * steps, s);
    return reach * returnStrength * (crest(d) + .45 * crest(e));
  }

  const trussCanvas = document.createElement('canvas');
  const trussX = 958, trussY = 434;
  trussCanvas.width = 800;
  trussCanvas.height = 525;
  const frame = trussCanvas.getContext('2d');
  frame.translate(-trussX, -trussY);
  const trussFade = frame.createLinearGradient(980, 0, 1180, 0);
  for (let k = 0; k <= 8; k++) {
    trussFade.addColorStop(k / 8, 'rgba(0,0,0,' + (1 - smooth(0, 8, k)) + ')');
  }
  const sections = new Float32Array((trussEnd - trussStart + 1) * 8);

  function truss(ctx, p) {
    for (let i = trussStart; i <= trussEnd; i++) {
      const e = edge(i,p), left = edge(i-1,p), right = edge(i+1,p);
      const tx = right[0]+right[2]-left[0]-left[2], ty = right[1]+right[3]-left[1]-left[3];
      const speed = Math.hypot(tx,ty), wx = e[2]-e[0], wy = e[3]-e[1], width = Math.hypot(wx,wy);
      const nx = wx/width, ny = wy/width, twist = tau*2*i/count + .24*Math.sin(p);
      const along = 5.9 + 3.1*Math.cos(twist), across = 6.6 + 4.5*Math.sin(twist);
      const k = (i-trussStart)*8;
      sections[k] = e[0]; sections[k+1] = e[1];
      sections[k+2] = wx; sections[k+3] = wy;
      sections[k+4] = (tx*ny-ty*nx)/speed*along;
      sections[k+5] = Math.min(width*.14,across);
      sections[k+6] = nx; sections[k+7] = ny;
    }

    function railPoint(i,v,depth,inset=0) {
      const k=(i-trussStart)*8, nx=sections[k+6], ny=sections[k+7];
      const shift=depth*sections[k+4], tuck=inset+depth*(1-2*v)*sections[k+5];
      return [sections[k]+v*sections[k+2]+ny*shift+nx*tuck,
        sections[k+1]+v*sections[k+3]-nx*shift+ny*tuck];
    }
    function corner(s, v, depth) {
      s = Math.max(trussStart, Math.min(trussEnd, s));
      const i=Math.min(trussEnd-1,Math.floor(s)), f=s-i;
      const a=railPoint(i,v,depth), b=railPoint(i+1,v,depth);
      return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
    }
    function rail(v, depth, inset, start=trussStart, end=trussEnd) {
      const path = new Path2D();
      for (let i=start; i<=end; i++) {
        const [x,y]=railPoint(i,v,depth,inset);
        if (i===start) path.moveTo(x,y);
        else path.lineTo(x,y);
      }
      return path;
    }
    function line(path, color, width) {
      frame.strokeStyle=color; frame.lineWidth=width; frame.stroke(path);
    }
    function segment(path, a, b) {
      path.moveTo(...a); path.lineTo(...b);
    }
    frame.clearRect(trussX,trussY,trussCanvas.width,trussCanvas.height);
    frame.lineJoin='round';

    for (const v of [0,1]) {
      line(rail(v,1,0),'#2c62d8',1.9);
      line(rail(v,0,v ? -4.5 : 4.5),'#3e82ff',1.1);
    }
    const topRail=rail(0,0,0), face=new Path2D(topRail);
    face.addPath(rail(1,0,0));
    line(face,'rgba(52,120,255,.22)',6.1);
    line(face,'#184ee0',3.6);
    line(rail(.46,0,0),'#264dc9',4.9);
    line(rail(.46,0,2.7),'#3866da',1.65);

    const spacing=17, shift=p/tau*spacing*15, origin=2*spacing;
    const frontRibs=new Path2D(), backRibs=new Path2D(), braces=new Path2D();
    const cyanFront=new Path2D(), cyanBack=new Path2D(), crestRibs=new Path2D();
    for (let j=Math.floor((trussStart-shift-origin)/spacing); j<=Math.floor((trussEnd-shift-origin)/spacing); j++) {
      const s=j*spacing+shift+origin;
      const a=corner(s,0,0), b=corner(s,1,0), c=corner(s,1,1), d=corner(s,0,1);
      const bright=((j%5)+5)%5===0;
      if (s>=trussStart) {
        segment(frontRibs,a,b);
        backRibs.moveTo(...a); backRibs.lineTo(...d); backRibs.lineTo(...c); backRibs.lineTo(...b);
        if (bright) {
          segment(cyanFront,a,b);
          cyanBack.moveTo(...a); cyanBack.lineTo(...d); cyanBack.lineTo(...c); cyanBack.lineTo(...b);
        }
        if (pulse(s,p)>.42) segment(crestRibs,d,c);
        const tick=corner(s,.48,0);
        segment(braces,corner(s-.9,.48,0),corner(s+.9,.48,0));
        segment(braces,tick,corner(s,.48, .55));
      }
      if (s>=trussStart && s+spacing<=trussEnd) {
        const even=j%2===0;
        segment(braces,corner(s,even ? .97 : .06,1),corner(s+spacing,bright ? .06 : .46,0));
        if (bright) segment(braces,corner(s,.05,0),corner(s+spacing*.55,.54,1));
      }
    }
    line(braces,'rgba(36,86,218,.82)',1.15);
    line(backRibs,'#386bdc',1.5);
    line(frontRibs,'#2154cf',2.65);

    const litRails=Array.from({length:6},()=>new Path2D());
    for (let i=trussStart; i<trussEnd; i+=3) {
      const j=Math.min(i+3,trussEnd), strength=pulse((i+j)*.5,p);
      if (strength<.025) continue;
      const k=(i-trussStart)*8, m=(j-trussStart)*8;
      const ax=sections[k], ay=sections[k+1], bx=sections[m], by=sections[m+1];
      const wx=sections[k+2], wy=sections[k+3], vx=sections[m+2], vy=sections[m+3];
      const nx=sections[k+6], ny=sections[k+7], ux=sections[m+6], uy=sections[m+7];
      const nearX=ax-13*nx, nearY=ay-13*ny, farX=ax+wx+23*nx, farY=ay+wy+23*ny;
      const mist=frame.createLinearGradient(nearX,nearY,farX,farY);
      mist.addColorStop(0,'rgba(48,212,248,0)');
      mist.addColorStop(.19,'rgba(66,222,240,.46)');
      mist.addColorStop(.46,'rgba(72,244,255,.68)');
      mist.addColorStop(.72,'rgba(95,230,243,.54)');
      mist.addColorStop(1,'rgba(48,212,248,0)');
      const tx=(ax-bx)*.045, ty=(ay-by)*.045;
      frame.globalAlpha=strength; frame.fillStyle=mist; frame.beginPath();
      frame.moveTo(nearX+tx,nearY+ty); frame.lineTo(bx-13*ux-tx,by-13*uy-ty);
      frame.lineTo(bx+vx+23*ux-tx,by+vy+23*uy-ty); frame.lineTo(farX+tx,farY+ty);
      frame.closePath(); frame.fill();
      const band=Math.round(strength*5);
      if (band) {
        const path=litRails[band];
        for (const v of [0,.46,1]) {
          path.moveTo(ax+v*wx,ay+v*wy); path.lineTo(bx+v*vx,by+v*vy);
        }
      }
    }
    for (let b=1;b<litRails.length;b++) {
      frame.globalAlpha=b/5;
      line(litRails[b],'rgba(69,219,235,.92)',4.6);
    }
    frame.globalAlpha=1;
    const envelope=new Path2D(topRail);
    for (let i=trussEnd;i>=trussStart;i--) envelope.lineTo(...railPoint(i,1,0));
    envelope.closePath();
    frame.save(); frame.clip(envelope);
    line(crestRibs,'rgba(128,251,255,.72)',2.4);
    line(cyanBack,'rgba(54,236,255,.44)',5.5);
    line(cyanFront,'rgba(54,236,255,.44)',7.5);
    line(cyanBack,'#4df2ff',1.8);
    line(cyanFront,'#4df2ff',3);
    line(cyanFront,'#e4ffff',1.2);
    line(cyanBack,'rgba(228,255,255,.85)',.75);
    frame.restore();

    frame.globalCompositeOperation='destination-out';
    frame.fillStyle=trussFade; frame.fillRect(trussX,trussY,1181-trussX,trussCanvas.height);
    frame.globalCompositeOperation='source-over';

    const beat=Math.floor(p/tau*54)%54;
    function noise(seed) {
      let n=Math.imul((beat+1)*131+seed,0x7feb352d);
      n=Math.imul(n^(n>>>16),0x846ca68b);
      return ((n^(n>>>16))>>>0)/4294967296;
    }
    const cuts=[];
    const active=4+Math.floor(noise(7)*3), rotate=Math.floor(noise(8)*7);
    for (const [slot,base] of [23,63,96,130,153,183,217].entries()) {
      if ((slot*3+rotate)%7>=active) continue;
      const n=slot*19+11;
      const at=corner(base+(noise(n)-.5)*8,.22+.58*noise(n+1),0);
      const w=Math.round(63+noise(n+2)*(slot<3?192:52));
      const x=Math.round(at[0]-.52*w), y=Math.round(at[1]-2), h=4+Math.floor(noise(n+3)*7);
      const dx=(noise(n+4)>.5?1:-1)*(7+Math.floor(noise(n+5)*9));
      cuts.push({x,y,w,h,dx,at:Math.round(at[0]),n});
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(trussX-20,trussY,trussCanvas.width+40,trussCanvas.height);
    for (const {x,y,w,h} of cuts) ctx.rect(x,y,w,h);
    ctx.clip('evenodd'); ctx.drawImage(trussCanvas,trussX,trussY); ctx.restore();
    for (const {x,y,w,h,dx,at,n} of cuts) {
      ctx.drawImage(trussCanvas,x-dx-trussX,y-trussY,w,h,x,y,w,h);
      const chip=at+dx-20+Math.floor(noise(n+6)*26);
      ctx.fillStyle='rgba(248,252,255,.92)';
      ctx.fillRect(chip,y,10+Math.floor(28*noise(n+7)),3+Math.floor(4*noise(n+8)));
      ctx.fillStyle='rgba(96,245,255,.88)';
      ctx.fillRect(chip+10+Math.floor(noise(n+9)*24),y+h-3,10+Math.floor(noise(n+10)*15),3);
    }

    const join=vertex(-1.4*steps,1,p), lower=vertex(13.6*steps,.05,p), end=vertex(11.8*steps,.16,p);
    const strand=ctx.createLinearGradient(join[0],0,end[0],0);
    strand.addColorStop(0,'rgba(226,242,253,0)'); strand.addColorStop(.28,'rgba(149,229,238,.84)');
    strand.addColorStop(.66,'#83d8ec'); strand.addColorStop(1,'rgba(52,102,222,.82)');
    ctx.beginPath(); ctx.moveTo(join[0]-41,join[1]+6);
    ctx.bezierCurveTo(join[0]+20,join[1]-29,lower[0]-38,lower[1]-26,...lower);
    ctx.quadraticCurveTo((lower[0]+end[0])*.5,(lower[1]+end[1])*.5+8,...end);
    ctx.strokeStyle=strand; ctx.lineWidth=1.65; ctx.stroke();

    const bend=corner(6.55*steps,.75,0), inlet=corner(13.7*steps,.2,0);
    for (const [angle,side] of [[6*p,11],[6*p+2.72,7.5]]) {
      const f=(1-Math.cos(angle))*.5;
      const x=bend[0]+(inlet[0]-bend[0])*f, y=bend[1]+(inlet[1]-bend[1])*f+43*Math.sin(angle);
      const r=side/Math.SQRT2;
      ctx.save(); ctx.beginPath(); ctx.moveTo(x,y-r); ctx.lineTo(x+r,y);
      ctx.lineTo(x,y+r); ctx.lineTo(x-r,y); ctx.closePath();
      ctx.shadowBlur=8; ctx.shadowColor='#70f8ff'; ctx.lineWidth=2.1;
      ctx.strokeStyle='#3ef2ff'; ctx.stroke(); ctx.restore();
    }
  }

  function trussStars(ctx,p) {
    for (const [i,x,y,w,h,tilt] of [[14*steps,1152,746,10,19,-.32],[20*steps,204,425,6.5,11,.19]]) {
      const e=edge(i,p), base=stations[i/steps];
      ctx.save(); ctx.translate(x+e[0]-base[0],y+e[1]-base[1]); ctx.rotate(tilt+.05*Math.sin(p));
      const tips=[[0,-h],[w,0],[0,h],[-w,0]];
      for (let j=0;j<4;j++) {
        const a=tips[j], b=tips[(j+1)%4], mx=.18*(a[0]+b[0]), my=.18*(a[1]+b[1]);
        ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(...a); ctx.lineTo(mx,my); ctx.closePath();
        ctx.fillStyle=j%2?'#b5c9df':'#859ab8'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(mx,my); ctx.lineTo(...b); ctx.closePath();
        ctx.fillStyle=j%2?'#dae8f5':'#f9fcff'; ctx.fill();
      }
      ctx.restore();
    }
  }

  const opals = [
    [627,669,207,540,110,0], [749,711,487,910,123,.3],
    [800,696,1153,918,130,.9], [873,663,1102,349,57,.5],
    [976,676,1147,558,44,0]
  ];
  const glassJoint = 24 * steps;
  const glassStart = 12 * steps;
  const glassEnd = count + Math.round(2.8 * steps);
  function frontGlassWeight(i) {
    return smooth(glassJoint, 27 * steps, i) * (1 - smooth(count + steps, glassEnd, i));
  }

  const glassCanvas = document.createElement('canvas');
  const glassLeft=72, glassTop=293;
  glassCanvas.width = 1190;
  glassCanvas.height = 674;
  const glassGL = glassCanvas.getContext('webgl2', {
    alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false
  });

  function createGlassRenderer(gl) {
    const vs = `#version 300 es
      precision highp float;
      precision highp int;
      layout(location=0) in vec4 edgeA;
      layout(location=1) in vec4 opticsA;
      layout(location=2) in vec4 edgeB;
      layout(location=3) in vec4 opticsB;
      layout(location=4) in vec2 cell;
      uniform float startArc, arcCount;
      uniform int opal;
      uniform vec4 axis;
      uniform float bladeWidth;
      out vec2 uv, screenPos, tangent, stripNormal;
      out float weight, energy, stripWidth;
      void main() {
        bool next = cell.x > .5;
        if (opal == 0) {
          float v = cell.y;
          vec4 edge = next ? edgeB : edgeA;
          vec4 optics = next ? opticsB : opticsA;
          tangent = optics.xy;
          stripNormal = vec2(-tangent.y, tangent.x);
          stripWidth = length(edge.zw - edge.xy);
          weight = optics.z;
          energy = optics.w;
          uv = vec2((startArc + float(gl_InstanceID) + float(next)) / arcCount, v);
          screenPos = mix(edge.xy, edge.zw, v);
        } else {
          uv = vec2(float(next), float(gl_VertexID / 2) * 2. - 1.);
          tangent = normalize(axis.zw - axis.xy);
          stripNormal = vec2(-tangent.y, tangent.x);
          screenPos = mix(axis.xy, axis.zw, uv.x) + stripNormal * bladeWidth * .62 * uv.y;
          weight = 0.; energy = 0.; stripWidth = bladeWidth;
        }
        gl_Position = vec4((screenPos - vec2(${glassLeft}.,${glassTop}.)) /
          vec2(${glassCanvas.width/2}.,-${glassCanvas.height/2}.) + vec2(-1.,1.), 0., 1.);
      }`;
    const fs = `#version 300 es
      precision highp float;
      precision highp int;
      uniform sampler2D backdrop;
      uniform float phase, bladePhase;
      uniform int opal;
      in vec2 uv, screenPos, tangent, stripNormal;
      in float weight, energy, stripWidth;
      out vec4 result;
      const float tau = 6.28318530718;
      float bell(float x) { return exp(-x*x); }
      vec3 interference(float h) {
        vec3 cyan = vec3(.43,.93,1.), blue = vec3(.47,.71,1.), violet = vec3(.76,.64,1.);
        vec3 pink = vec3(1.,.80,.91), gold = vec3(1.,.96,.80);
        h = 5. * fract(h);
        if (h < 1.) return mix(cyan,blue,smoothstep(0.,1.,h));
        if (h < 2.) return mix(blue,violet,smoothstep(1.,2.,h));
        if (h < 3.) return mix(violet,pink,smoothstep(2.,3.,h));
        if (h < 4.) return mix(pink,gold,smoothstep(3.,4.,h));
        return mix(gold,cyan,smoothstep(4.,5.,h));
      }
      vec4 opalFilm() {
        float u = uv.x, p = bladePhase;
        float arch=sin(.5*tau*u);
        float y=.62*uv.y-arch*(.055*sin(8.*u-2.*p)+.025*cos(13.*u+3.*p));
        float tip=.91+.024*sin(2.*p), spur=.74+.055*cos(3.*p+.6);
        float bodyWidth=(.39-.16*u)*sin(.5*tau*min(1.,u/tip))*(1.+.13*sin(12.*u+3.*p));
        float mainEdge=min(bodyWidth-abs(y),3.*(tip-u));
        float longAxis=arch*(.16+.045*sin(10.*u-2.*p))+.13*smoothstep(.38,.77,u);
        float longEdge=.125*arch*(1.-.7*u)-abs(y-longAxis);
        float spurAxis=-.18*arch-.15*smoothstep(.22,.66,u)+.037*arch*sin(12.*u+3.*p);
        float shortEdge=min(.118*sin(.5*tau*min(1.,u/spur))-abs(y-spurAxis),3.*(spur-u));
        float edge=max(mainEdge,max(longEdge,shortEdge))*stripWidth;
        float v=y/(.19+.18*arch);
        float flow=v+.26*sin(8.*u-2.2*v-2.*p)+.13*sin(13.*u+3.1*v+3.*p);
        float swell=cos(11.*u+3.6*v-2.*p);
        float stream=(.80+.20*swell)*(sin(10.*flow+2.8*u-2.*p)+.46*sin(16.*flow-6.*u+3.*p))
          +.98*swell+.32*sin(15.*u-2.4*v+3.*p)-.12;
        float aa=max(.035,fwidth(stream)), pool=smoothstep(-.45*aa,.45*aa,stream);
        float outline=1.-smoothstep(.24*aa,1.05*aa,abs(stream));
        if (edge < -.6) discard;
        const vec3 dye[5]=vec3[5](vec3(92,232,224),vec3(90,166,255),vec3(186,164,255),
          vec3(255,242,152),vec3(255,190,222));
        float hue=5.*fract(.97*u+.29*flow+.16*cos(7.*u-2.*p)-p/tau);
        int k=int(hue);
        vec3 oil=mix(dye[k],dye[(k+1)%5],smoothstep(0.,1.,fract(hue)))/255.;
        vec3 film=mix(vec3(.89,.94,.97),vec3(.98,.99,1.),.52+.34*cos(6.*u+3.*flow-2.*p));
        film=mix(film,oil,pool*(.69+.17*smoothstep(580.,920.,screenPos.x)));
        film=mix(film,vec3(.49,.61,.70),max(.70*outline,.65*(1.-smoothstep(.15,1.12,edge))));
        float alpha=(.73+.19*pool+.06*outline)*smoothstep(-.5,.6,edge);
        if (opal==2) alpha*=(.66+.34*pool)*smoothstep(0.,.17,u);
        return vec4(film*alpha,alpha);
      }
      vec4 stretchedBackdrop(vec2 pos, vec2 along) {
        return .30*texture(backdrop,pos-along)+.40*texture(backdrop,pos)+.30*texture(backdrop,pos+along);
      }
      vec4 ribbonFilm() {
        float a = tau*uv.x, v=uv.y, p=phase;
        float river = sin(8.*a - 4.*p + 1.4*v);
        float crossFold = sin(17.*a + 4.3*v - 2.*p);
        float shimmer = sin(39.*a - 8.*v + 8.*p);
        float f = v + .048*river + .031*crossFold + .011*shimmer;
        float s = sin(24.*f - 6.*a + 2.*p);
        float crease = f + .053*sin(4.*a + 3.*v - 2.*p) + .025*sin(20.*a-3.*p);
        float focus = clamp(.48 + .38*river + .18*crossFold,0.,1.);
        float lightBand = .39 + .072*sin(7.*a-2.*p) + .018*cos(25.*a+3.*p);
        float bandWidth = .027+.106*focus*focus+.018*(.5+.5*cos(4.*a-1.*p));
        float bandEdge = crease-lightBand-bandWidth;
        float broad = 1.-smoothstep(.70*bandWidth,bandWidth+.013,abs(crease-lightBand));
        float tracks=2.9*crease+3.6*smoothstep(.39,.88,crease)
          +.24*sin(9.*a-2.*p+7.*v)+.12*sin(19.*a+7.*p-6.*v);
        float line=fract(tracks+.5)-.5;
        float lower=smoothstep(.32,.77,v);
        float hot=bell((line+.116)/.070)*(.39+.29*lower+.16*focus);
        float gloss=.52+.48*smoothstep(-.55,.75,sin(7.*a+19.*v-2.*p));
        float trench=bell(line/(.066+.054*focus))*(.13+.48*lower)*(.65+.32*focus)*gloss;
        hot*=gloss;
        float deepFold=v+.039*river+.028*crossFold+.008*shimmer+.040*sin(5.*a-2.*p+2.*v);
        float deep=bell((deepFold-.792)/(.012+.011*focus))*(.64+.36*focus);
        float hair=bell((deepFold-.826)/.0085)*(.58+.39*focus);
        float sheen=.27+.73*smoothstep(.72,.83,uv.x);
        broad*=sheen; hot*=sheen; trench*=sheen; deep*=sheen; hair*=sheen;
        float lip=sheen*bell((bandEdge-.022)/(.014+.015*focus))*(.36+.54*gloss);
        float steel=clamp(.82*trench+.88*deep+.61*hair+lip,0.,1.);
        vec3 ice=mix(vec3(.77,.81,.87),vec3(.946,.966,.985),.54+.26*s+.13*river);
        float inlet=smoothstep(880.,1210.,screenPos.x);
        float foldColour=smoothstep(.18,.52,v)*(1.-smoothstep(.8,.98,v));
        float shoulder=bell(bandEdge/.055);
        float nacre=(.055+.105*weight+.14*inlet)*foldColour*(.47+.53*focus)*mix(1.8,2.2,max(shoulder,hot));
        ice=mix(ice,interference(.36*sin(7.*a-2.*p)+.22*cos(3.*p-4.*v)+2.*crease+.07*shimmer),nacre);
        vec3 groove=mix(vec3(.416,.510,.678),vec3(.216,.353,.659),smoothstep(.22,.72,steel));
        groove=mix(groove,vec3(.118,.243,.580),smoothstep(.71,.99,steel));
        ice=mix(ice,groove,steel);
        if (weight>.0001) {
          float slope=1.64*s+.67*crossFold+.34*sin(13.*crease-3.*p+river)+.18*shimmer;
          float curvature=.5+.5*sin(2.4*slope+river+.8*deep);
          float bend=mix(18.,42.,curvature), split=mix(7.,11.,curvature);
          vec2 size=vec2(${ribbonRefraction.width}.,${ribbonRefraction.height}.);
          vec2 pos=(screenPos-vec2(${ribbonRefraction.x}.,${ribbonRefraction.y}.))/size;
          vec2 ray=normalize(stripNormal*cos(slope)+tangent*sin(slope))/size;
          vec2 along=22.*normalize(tangent)/size, center=pos+ray*bend;
          vec4 red=stretchedBackdrop(center+ray*split,along);
          vec4 green=stretchedBackdrop(center,along);
          vec4 blue=stretchedBackdrop(center-ray*split,along);
          vec3 env=vec3(red.r,green.g,blue.b)*mix(vec3(1.),groove,.5*steel)+ice*(1.-vec3(red.a,green.a,blue.a));
          float dye=clamp(.72*steel+.30*inlet+.22*curvature-.56*max(hot,broad),0.,1.);
          ice=sqrt(mix(ice*ice,env*env,weight*mix(.22,.36,dye)));
        }
        float highlight=clamp(hot+broad*(.82+.18*focus)+.59*sheen*bell((deepFold-.768)/.009),0.,1.);
        vec3 silver=mix(vec3(.937,.965,.992),vec3(1.),smoothstep(.55,.94,highlight));
        ice=mix(ice,silver,mix(highlight,smoothstep(.08,.94,highlight),weight));
        ice = mix(ice,vec3(.65,1.,1.),energy*weight*smoothstep(670.,1090.,screenPos.x)*(.18+.33*broad));
        float rim = min(v,1.-v)*stripWidth;
        float white = bell((rim-1.25)/.86);
        float ink = bell((rim-2.7)/.72)+.63*bell(rim/.6);
        float weld = smoothstep(1020.,1210.,screenPos.x);
        ice = mix(ice,mix(vec3(.59,.69,.81),vec3(.12,.30,.78),weld),clamp(ink,0.,1.));
        ice = mix(ice,mix(vec3(1.),vec3(.26,.48,.97),weld),white*.96);
        float tongue = clamp(.54+.27*sin(26.*crease+4.*river-2.*p)+.19*sin(43.*f-7.*a+3.*p),0.,1.);
        float x=screenPos.x;
        float fade = 1.-smoothstep(1035.+72.*tongue,1170.+70.*tongue,x);
        fade = mix(fade,1.-smoothstep(1195.,1240.,x),max(white,min(1.,ink))*.85);
        float alpha = (.989+.006*max(white,broad))*fade;
        alpha *= smoothstep(0.,max(.45,fwidth(rim)),rim);
        return vec4(ice*alpha,alpha);
      }
      void main() { result = opal > 0 ? opalFilm() : ribbonFilm(); }`;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const uniform = Object.fromEntries(['startArc','arcCount','opal','axis','bladeWidth','phase','bladePhase']
      .map(name=>[name,gl.getUniformLocation(program,name)]));
    gl.uniform1f(uniform.arcCount,count);
    const rows = new Float32Array((Math.max(glassJoint-glassStart,glassEnd-glassJoint)+1)*8);
    const cell = new Float32Array(26*2);
    for (let j=0;j<26;j++) { cell[2*j]=j%2; cell[2*j+1]=Math.floor(j/2)/12; }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,cell,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,rows.byteLength,gl.DYNAMIC_DRAW);
    for (let j=0;j<4;j++) {
      gl.enableVertexAttribArray(j);
      gl.vertexAttribPointer(j,4,gl.FLOAT,false,32,16*j);
      gl.vertexAttribDivisor(j,1);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    let textureWidth = 1;
    return (ctx,p,front,backdropCanvas) => {
      const a = front ? glassJoint : glassStart, b = front ? glassEnd : glassJoint;
      for (let i=a,k=0;i<=b;i++,k+=8) {
        const e=edge(i,p), prev=edge(i-1,p), next=edge(i+1,p);
        const dx=next[0]+next[2]-prev[0]-prev[2], dy=next[1]+next[3]-prev[1]-prev[3];
        const len=Math.hypot(dx,dy);
        rows[k]=e[0]; rows[k+1]=e[1]; rows[k+2]=e[2]; rows[k+3]=e[3];
        rows[k+4]=dx/len; rows[k+5]=dy/len;
        rows[k+6]=frontGlassWeight(i); rows[k+7]=pulse(i,p);
      }
      if (backdropCanvas) {
        if (textureWidth !== backdropCanvas.width) {
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,backdropCanvas);
          textureWidth = backdropCanvas.width;
        } else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,backdropCanvas);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,rows,0,(b-a+1)*8);
      gl.uniform1i(uniform.opal,0);
      gl.uniform1f(uniform.startArc,a);
      gl.uniform1f(uniform.phase,p);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,26,b-a);
      gl.uniform1i(uniform.opal,front?2:1);
      for (let j=front?4:0;j<(front?5:4);j++) {
        const [x,y,tx,ty,w,lag]=opals[j];
        gl.uniform4f(uniform.axis,x,y,tx,ty);
        gl.uniform1f(uniform.bladeWidth,w);
        gl.uniform1f(uniform.bladePhase,p+lag);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      }
      const left=front?178:72, top=front?437:293, w=front?1080:1190, h=front?460:674;
      ctx.drawImage(glassCanvas,left-glassLeft,top-glassTop,w,h,left,top,w,h);
    };
  }

  function drawGlass2D(ctx,p,front,backdropCanvas) {
    const g=glassCanvas.getContext('2d'), a=front?glassJoint:glassStart, b=front?glassEnd:glassJoint;
    g.setTransform(1,0,0,1,-glassLeft,-glassTop);
    g.clearRect(0,0,1920,1080);
    function strip(first,last,lower,upper) {
      g.beginPath();
      for (let i=first;i<=last;i++) {
        const [x,y]=vertex(i,lower(i),p);
        if (i===first) g.moveTo(x,y); else g.lineTo(x,y);
      }
      for (let i=last;i>=first;i--) g.lineTo(...vertex(i,upper(i),p));
      g.closePath();
    }
    strip(a,b,()=>0,()=>1);
    g.fillStyle='rgba(219,227,238,.965)'; g.fill();
    if (backdropCanvas) {
      g.save();
      g.globalCompositeOperation='source-atop';
      for (let i=a;i<b;i+=12) {
        const last=Math.min(i+12,b), mid=(i+last)/2, angle=tau*mid/count;
        const from=vertex(i,.5,p), to=vertex(last,.5,p);
        const dx=to[0]-from[0], dy=to[1]-from[1], length=Math.hypot(dx,dy);
        const tx=dx/length, ty=dy/length;
        for (const [lo,hi] of [[0,.61],[.61,1]]) {
          const v=(lo+hi)/2, river=Math.sin(8*angle-4*p+1.4*v);
          const slope=1.6*Math.sin(24*v-6*angle+2*p+river)+.66*Math.sin(17*angle+4.3*v-2*p);
          const curve=.5+.5*Math.sin(2.4*slope+river), bend=18+24*curve;
          const rx=bend*(-ty*Math.cos(slope)+tx*Math.sin(slope));
          const ry=bend*(tx*Math.cos(slope)+ty*Math.sin(slope));
          const dye=frontGlassWeight(mid)*(.22+.14*((lo>0 ? .56 : 0)+.44*curve));
          let opacity=1-dye;
          g.save();strip(i,last,()=>lo,()=>hi);g.clip();
          for (const offset of [-22,0,22]) {
            const amount=dye*(offset===0 ? .4 : .3);
            opacity+=amount;
            g.globalAlpha=amount/opacity;
            g.drawImage(backdropCanvas,ribbonRefraction.x-rx-offset*tx,ribbonRefraction.y-ry-offset*ty,
              ribbonRefraction.width,ribbonRefraction.height);
          }
          g.restore();
        }
      }
      g.restore();
    }
    const rainbow=g.createLinearGradient(160,850,1180,550);
    for(let n=0;n<=8;n++) {
      const hue=204+82*Math.sin(n*1.1-2*p);
      rainbow.addColorStop(n/8,`hsla(${hue},78%,82%,.49)`);
    }
    for (let n=0;n<6;n++) {
      const crease=i=>.12+.143*n+.058*Math.sin((7+n)*tau*i/count-4*p+n)
        +.032*Math.cos(17*tau*i/count+2*p-n)+.01*Math.sin(33*tau*i/count-7*p);
      strip(a,b,i=>crease(i)-.010,i=>crease(i)+.010);
      g.fillStyle=n<2?rainbow:['#6a82ad','#375aa8','#1e3e94','#6a82ad'][n-2];
      g.globalAlpha=n<2?1:.68;g.fill();g.globalAlpha=1;
      strip(a,b,i=>crease(i)-.025,i=>crease(i)-.010);
      g.fillStyle='rgba(249,252,255,.90)'; g.fill();
      if (n===2) {
        strip(a,b,i=>crease(i)-.119-.085*Math.cos(9*tau*i/count-2*p),i=>crease(i)-.018);
        g.fillStyle='rgba(249,252,255,.94)'; g.fill();
      }
    }
    const rim=g.createLinearGradient(1020,0,1210,0);
    rim.addColorStop(0,'white');rim.addColorStop(1,'#427cf5');
    for (const v of [0,1]) {
      strip(a,b,()=>v,()=>v);
      g.strokeStyle='#a3b7ce';g.lineWidth=2.5;g.stroke();
      g.strokeStyle=rim;g.lineWidth=1.1;g.stroke();
    }
    g.globalCompositeOperation='destination-in';
    const end=g.createLinearGradient(1030,0,1240,0);
    end.addColorStop(0,'black');end.addColorStop(.56+.075*Math.sin(2*p),'rgba(0,0,0,.57)');
    end.addColorStop(1,'transparent');g.fillStyle=end;g.fillRect(0,0,1920,1080);
    g.globalCompositeOperation='source-over';
    for (let j=front?4:0;j<(front?5:4);j++) {
      const [x,y,tx,ty,w,lag]=opals[j], phase=p+lag, dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy);
      g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));
      const spine=u=>Math.sin(Math.PI*u)*(.055*Math.sin(8*u-2*phase)+.025*Math.cos(13*u+3*phase));
      const tip=.91+.024*Math.sin(2*phase), spur=.74+.055*Math.cos(3*phase+.6);
      g.beginPath();
      for (const [lobe,end] of [tip,1,spur].entries()) {
        for (let n=0;n<=96;n++) {
          const u=end*(1-Math.abs(n-48)/48), arch=Math.sin(Math.PI*u);
          let center=spine(u), half;
          if (lobe===0) half=(.39-.16*u)*Math.sin(Math.PI*u/tip)*(1+.13*Math.sin(12*u+3*phase));
          else if (lobe===1) {
            center+=arch*(.16+.045*Math.sin(10*u-2*phase))+.13*smooth(.38,.77,u);
            half=.125*arch*(1-.7*u);
          } else {
            center+=-.18*arch-.15*smooth(.22,.66,u)+.037*arch*Math.sin(12*u+3*phase);
            half=.118*Math.sin(Math.PI*u/spur);
          }
          const yy=w*(center+(n<48?half:-half));
          if (!n) g.moveTo(0,yy); else g.lineTo(len*u,yy);
        }
        g.closePath();
      }
      g.strokeStyle='rgba(125,156,177,.63)';g.lineWidth=1.1;g.stroke();
      g.fillStyle='rgba(239,248,252,.83)';g.fill();g.clip();
      const dye=['#5ce8e0','#5aa6ff','#baa4ff','#fff298','#ffbede'];
      for (let k=0;k<5;k++) {
        const start=.025+.115*k+.038*Math.sin(2*phase+k), span=.36+.12*Math.cos(k*1.8+3*phase);
        const oil=g.createLinearGradient(len*start,0,len*(start+span),0);
        oil.addColorStop(0,dye[(k+j)%5]);oil.addColorStop(1,dye[(k+j+1)%5]);
        g.beginPath();
        for (let n=0;n<=48;n++) {
          const t=1-Math.abs(n-24)/24,u=start+span*t;
          const center=spine(u)+.18*Math.sin(4.2*k+1.9*u)+.069*Math.sin(8*u-2*phase+k);
          const half=(.065+.040*Math.cos(7*u+3*phase+k))*Math.sin(Math.PI*t);
          const yy=w*(center+(n<24?half:-half));
          if (!n) g.moveTo(len*u,yy); else g.lineTo(len*u,yy);
        }
        g.closePath();g.globalAlpha=.82;g.fillStyle=oil;g.fill();
        g.strokeStyle='#8ea9b9';g.lineWidth=.8;g.stroke();
      }
      g.restore();
    }
    ctx.drawImage(glassCanvas,glassLeft,glassTop);
  }
  const drawGlass = glassGL ? createGlassRenderer(glassGL) : drawGlass2D;

  const wireTurns=[2,3,2,1,3,2];
  const wireSpeeds=[2,2,2,2,2,1];
  const wireOffsets=[2.07,4.72,3.82,1.18,1.2,5.1];
  const wires=wireTurns.map(()=>Array.from({length:count},()=>[0,0,0,0,0]));
  let wirePhase;
  function updateWires(p) {
    if (wirePhase===p) return;
    wirePhase=p;
    for (let i=0;i<count;i++) {
      const e=edge(i,p), before=edge(i-4,p), after=edge(i+4,p);
      const dx=after[0]+after[2]-before[0]-before[2], dy=after[1]+after[3]-before[1]-before[3];
      const len=Math.hypot(dx,dy), tx=dx/len, ty=dy/len;
      const x=(e[0]+e[2])/2, y=(e[1]+e[3])/2, width=Math.hypot(e[2]-e[0],e[3]-e[1]);
      const s=i/count, angle=tau*s, waistDistance=Math.abs(s-.932-Math.round(s-.932));
      const reach=.62+.38*smooth(.02,.22,waistDistance);
      const glass=1-smooth(980,1220,x), energy=pulse(i,p);
      const outside=20+17*smooth(525,750,y);
      const skirt=((1+Math.cos(angle-.89*tau))*.5)**6;
      for (let j=0;j<wires.length;j++) {
        const turn=wireTurns[j]*angle+wireSpeeds[j]*p+wireOffsets[j];
        const gleam=(.5+.5*Math.sin(4*angle-2*p+j))**2;
        let radius, lead, thickness;
        if (j<2) {
          radius=width*.44+18*reach;
          lead=25;
          thickness=2.25+6.2*glass*gleam;
        } else if (j<4) {
          radius=width*(.32+.13*glass)+reach*(3+glass*(26+(j===2?102:61)*skirt));
          lead=14+43*glass;
          thickness=1.2+glass*(1.8+2.4*gleam);
        } else {
          radius=width*.52+outside*reach;
          lead=37;
          thickness=1.6+1.8*glass*gleam;
        }
        const normal=radius*Math.cos(turn), tangent=lead*Math.sin(turn);
        const w=wires[j][i];
        w[0]=x-ty*normal+tx*tangent;
        w[1]=y+tx*normal+ty*tangent;
        w[2]=thickness;
        w[4]=energy;
      }
    }
    for (const wire of wires) {
      for (let i=0;i<count;i++) {
        const w=wire[i], a=wire[wrap(i-1)], b=wire[wrap(i+1)];
        const dx=b[0]-a[0], dy=b[1]-a[1], scale=w[2]/Math.sqrt(dx*dx+dy*dy);
        w[2]=-dy*scale; w[3]=dx*scale;
      }
    }
  }
  function filaments(ctx,p,a,b) {
    updateWires(p);
    const rim=ctx.createLinearGradient(200,0,1220,0);
    rim.addColorStop(0,'#8ca6c9'); rim.addColorStop(780/1020,'#6f90be'); rim.addColorStop(1,'#1d54eb');
    const pearl=ctx.createLinearGradient(200,0,1220,0);
    pearl.addColorStop(0,'#d8e5f2'); pearl.addColorStop(.31,'#eae4ef'); pearl.addColorStop(.56,'#d9ebef');
    pearl.addColorStop(780/1020,'#d8e5f2'); pearl.addColorStop(1,'#2e67f0');
    const glint=ctx.createLinearGradient(980,0,1220,0);
    glint.addColorStop(0,'#ffffff'); glint.addColorStop(.48,'#ecfaff'); glint.addColorStop(1,'#3c7dff');
    const glow=Array.from({length:6},()=>new Path2D());
    for (const wire of wires) {
      for (const [lo,hi,fill] of [[-.5,.5,rim],[-.41,.35,pearl],[-.29,.07,glint]]) {
        ctx.beginPath();
        for (let i=a;i<=b;i+=2) {
          const pt=wire[wrap(i)];
          if (i===a) ctx.moveTo(pt[0]+pt[2]*lo,pt[1]+pt[3]*lo);
          else ctx.lineTo(pt[0]+pt[2]*lo,pt[1]+pt[3]*lo);
        }
        for (let i=b;i>=a;i-=2) {
          const pt=wire[wrap(i)];
          ctx.lineTo(pt[0]+pt[2]*hi,pt[1]+pt[3]*hi);
        }
        ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
      }
      for (let i=a;i<b;i+=2) {
        const u=wire[wrap(i)], v=wire[wrap(i+2)];
        const brightness=Math.round(6*(u[4]+v[4])*.5);
        if (!brightness) continue;
        const path=glow[brightness-1];
        path.moveTo(u[0],u[1]); path.lineTo(v[0],v[1]);
      }
    }
    ctx.lineWidth=1.7;
    for (let k=0;k<glow.length;k++) {
      ctx.strokeStyle='rgba(123,248,255,'+(k+1)/glow.length+')';
      ctx.stroke(glow[k]);
    }
  }
  const drops=[[385,277,11,-.08],[354,908,9,-.18],[404,847,12,.59],
    [1041,739,9,-.29],[1089,823,13,-.79],[214,391,8,.61]];
  function droplets(ctx,p) {
    drops.forEach(([x,y,r,tilt],j)=>{
      ctx.save();
      ctx.translate(x+3*Math.sin(p+j),y+2*Math.cos(p+j));
      ctx.rotate(tilt+.16*Math.sin(p+j));
      const drop=ctx.createLinearGradient(0,-4,0,4);
      drop.addColorStop(0,'rgba(139,163,193,.72)');
      drop.addColorStop(.36,'rgba(255,255,255,.96)');
      drop.addColorStop(.6,'rgba(223,237,250,.60)');
      drop.addColorStop(1,'rgba(159,180,205,.70)');
      ctx.beginPath(); ctx.moveTo(-r,2); ctx.bezierCurveTo(-r+1,-4,0,-5,r,-2);
      ctx.quadraticCurveTo(r*.4,5,-r,2); ctx.fillStyle=drop; ctx.fill();
      ctx.restore();
    });
  }
  return function drawRibbon(ctx,phase,front,backdropCanvas) {
    const p=(phase%1)*tau;
    ctx.save();
    if (front) {
      drawGlass(ctx,p,true,backdropCanvas);
      filaments(ctx,p,24*steps-1,count+1);
    } else {
      truss(ctx,p);
      drawGlass(ctx,p,false);
      filaments(ctx,p,-1,24*steps+1);
      trussStars(ctx,p);
      droplets(ctx,p);
    }
    ctx.restore();
  };
})();
