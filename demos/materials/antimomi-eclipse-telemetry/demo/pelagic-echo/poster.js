(() => {
  const canvas = document.querySelector('canvas');
  const W = 1600, H = 900, duration = 10;
  const gl = canvas.getContext('webgl', { alpha:true, antialias:false, preserveDrawingBuffer:true, premultipliedAlpha:false });
  const dpr = 1.4;
  const tau = Math.PI * 2;
  const layers = [
    {id:'water',title:'L1 · 水下剖面',desc:'远景水体、等深线、海床网格和近处浮游颗粒。',kind:'code',tag:'代码'},
    {id:'profile',title:'L2 · 鲸鸣声谱',desc:'左侧叠置的声谱切片、移动读数线和回声抵达时的闪光。',kind:'code',tag:'代码'},
    {id:'paths',title:'L3 · 往返声路',desc:'两道倾角不同的闭合细轨在人物前后穿插，光点沿各自的声路移动。',kind:'code',tag:'代码'},
    {id:'person',title:'L4 · 深海观测员',desc:'发束、鲸尾、裙边和手势随时间微动，肤色、棉布和头发分别接收深水光。',kind:'bitmap',tag:'位图 + 形变'},
    {id:'sphere',title:'L5 · 双层玻璃球',desc:'按五指遮挡轮廓从原画中分出完整的可见球面，包含蓝色内层、透明外层和红色发射光点。',kind:'bitmap',tag:'位图 + 光效'},
    {id:'station',title:'L6 · 观测站记录',desc:'左侧站徽、题名、载频和收发状态，以及剖面上缘的航线与刻度。',kind:'code',tag:'代码'},
    {id:'wave',title:'L7 · 波前与声程标尺',desc:'暗波和返回亮波沿传播边界掠过局部，底栏游标记录声程。',kind:'code',tag:'代码'}
  ];
  const visible=Object.fromEntries(layers.map(layer=>[layer.id,true]));
  visible.checker=false;
  visible.showMesh=false;
  const light = { ink:'#102d45', mute:'#436777', pale:'#aac4c8', teal:'#037d88', coral:'#c94e42', hair:'#bbdcdf' };
  const dark = { ink:'#ddf3f1', mute:'#99bdce', pale:'#3c647a', teal:'#64eddb', coral:'#ffa497', hair:'#355e75' };

  function makeSheet(night, overlay) {
    const p = night ? dark : light;
    const sheet = document.createElement('canvas');
    sheet.width = W * dpr; sheet.height = H * dpr;
    const c = sheet.getContext('2d');
    c.scale(dpr,dpr);
    function line(x1,y1,x2,y2,color,width=1) {
      c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.lineWidth=width; c.strokeStyle=color; c.stroke();
    }
    function path(points,color,width=1) {
      c.beginPath();
      points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
      c.strokeStyle=color; c.lineWidth=width; c.stroke();
    }
    function dot(x,y,r,col) {
      c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
    }
    function circle(x,y,r,color,width=1,start=0,end=tau) {
      c.beginPath(); c.arc(x,y,r,start,end); c.strokeStyle=color; c.lineWidth=width; c.stroke();
    }
    function text(x,y,s,font,color=p.ink,align='left') {
      c.font=font; c.fillStyle=color; c.textAlign=align; c.fillText(s,x,y);
    }
    const mono=(size)=>'500 '+size+'px Consolas,monospace';
    const sans=(size,weight=500)=>weight+' '+size+'px Bahnschrift,"Segoe UI",sans-serif';
    function track(x,y,s,size,space,col=p.ink) {
      c.font=sans(size,600); c.fillStyle=col; c.textAlign='left';
      for(const a of s){ c.fillText(a,x,y); x+=c.measureText(a).width+space; }
    }
    function cross(x,y,r,color) {
      line(x-r,y,x+r,y,color,.8); line(x,y-r,x,y+r,color,.8);
    }
    if(overlay) {
      c.fillStyle=night?'#0c2436':'#f4fbf9'; c.fillRect(0,868,1600,32);
      line(0,868,1600,868,p.teal,1);
      track(26,889,'D S  /  0 2',11,1.15,p.ink);
      text(110,889,'PELAGIC LISTENING STATION',mono(10),p.mute);
      line(303,868,303,900,p.pale,.8);
      text(325,889,'ACOUSTIC PATH',mono(10),p.mute);
      const y=885;
      line(437,y,1280,y,p.pale,.8);
      for(let i=0;i<=40;i++) line(437+i*21,y-(i%4===0?4:2),437+i*21,y+(i%4===0?4:2),p.mute,.7);
      text(1310,889,'Δt  4.60 s',mono(11),p.ink);
      text(1573,889,'DEEPSEEK  /  FIELD PLATE',mono(10),p.mute,'right');
      return sheet;
    }

    function waterBack(){
      const bg=c.createLinearGradient(0,0,1350,900);
      if(night){bg.addColorStop(0,'#071c2c');bg.addColorStop(.48,'#072b43');bg.addColorStop(1,'#09263f');}
      else{bg.addColorStop(0,'#f9fcf7');bg.addColorStop(.54,'#eaf8f6');bg.addColorStop(1,'#cde3f0');}
      c.fillStyle=bg; c.fillRect(0,0,W,H);
      const bloom=c.createRadialGradient(1327,156,15,1327,156,670);
      bloom.addColorStop(0,night?'rgba(36,135,155,.57)':'rgba(255,255,255,.95)');
      bloom.addColorStop(1,night?'rgba(14,55,74,0)':'rgba(247,255,251,0)');
      c.fillStyle=bloom; c.fillRect(302,0,1298,H);
      c.save();c.beginPath();c.rect(303,0,1297,868);c.clip();
      for(let i=0;i<45;i++){
        const points=[];
        for(let x=250;x<=1620;x+=6){
          const u=(x-320)/1290;
          const y=72+i*9.5 + 44*Math.sin(u*5.4+i*.062)-65*Math.cos(u*8.3-i*.032)
            + 45*Math.exp(-Math.pow((u-.67)*4,2))*Math.sin(u*6.5+i*.09);
          points.push([x,y]);
        }
        c.globalAlpha=i%6===0?.46:.21;
        path(points,p.teal,i%6===0?.92:.62);
      }
      c.globalAlpha=1;
      for(let i=0;i<75;i++){
        const x=330+(i*173.771)%1250, y=22+(i*137.291)%819;
        if(i%7===0)cross(x,y,2.5,p.hair);else dot(x,y,i%4===0?1.3:.7,p.hair);
      }
      // Slanted sound-channel grid, seen through the suspended figure.
      for(let r=0;r<13;r++) {
        const pts=[];
        for(let x=280;x<1650;x+=10){
          const y=850-r*8-Math.pow((x-850)/810,2)*(28+r*12)+Math.sin(x/158+r*.12)*11;
          pts.push([x,y]);
        }
        c.globalAlpha=.4;path(pts,p.pale,.7);
      }
      c.globalAlpha=1;
      c.restore();
    }
    function sectionHeading(){
      c.save();c.beginPath();c.rect(303,0,1297,868);c.clip();
      track(331,32,'HYDROACOUSTIC SECTION',11,2,p.ink);
      text(332,53,'TRANSECT  02  /  34° N',mono(10),p.mute);
      for(let i=0;i<40;i++){const x=735+i*18;line(x,16,x,16+(i%5===0?8:3),p.mute,.7);}
      text(1577,35,'PL. 02',sans(23,650),p.ink,'right');
      text(1578,55,'NORTH PACIFIC',mono(10),p.mute,'right');
      c.restore();
    }
    function stationHeading(){
      const side=c.createLinearGradient(0,0,330,820);
      side.addColorStop(0,night?'#071c2b':'#fbfcf6');
      side.addColorStop(1,night?'#12364a':'#dfefea');
      c.fillStyle=side;c.fillRect(0,0,303,868);
      line(302.5,0,302.5,868,p.teal,1.2);
      // The station mark is a hydrophone hanging between two acoustic lobes.
      c.save();c.translate(43,43);
      circle(0,0,15,p.ink,.85);
      c.beginPath();c.moveTo(-11,-3);c.bezierCurveTo(-5,-6,-4,7,0,8);
      c.bezierCurveTo(5,5,5,-6,11,-3);c.strokeStyle=p.teal;c.lineWidth=1.8;c.stroke();
      line(0,-10,0,1,p.ink,1);dot(0,2,2,p.coral);c.restore();
      track(69,40,'PELAGIC',13,2.1);
      track(69,54,'OBSERVATORY',8.5,1.9,p.mute);
      text(275,48,'DS—02',mono(13),p.ink,'right');
      line(28,71,275,71,p.pale,.9);
      track(29,108,'ACOUSTIC FIELD NOTES',10,1.65,p.mute);
      text(25,190,'Pelagic',sans(79,320));
      c.save();c.transform(1,0,-.13,1,33,0);
      text(24,260,'Echo',sans(87,650));c.restore();
      dot(234,250,4.4,p.coral);line(244,250,271,250,p.coral,1.4);
      track(30,301,'DEEP-WATER RETURN',12,1.2,p.ink);
      line(28,327,275,327,p.ink,.95);
    }
    function callProfile(){
      text(29,352,'FIG. 1',mono(10),p.mute);track(97,352,'CALL PROFILE',11,1.7);
      // Stacked slices of the received call. Each ridge shares the same two frequency sweeps.
      c.save();c.beginPath();c.rect(27,374,249,221);c.clip();
      for(let i=0;i<=5;i++) line(29,387+i*38,275,387+i*38,p.hair,.65);
      for(let i=0;i<=5;i++) line(34+i*47,384,34+i*47,586,p.hair,.6);
      for(let j=0;j<48;j++){
        const pts=[];const z=j/47;
        for(let i=0;i<=140;i++){
          const u=i/140;
          const wing=Math.pow(Math.sin(Math.PI*u),.7);
          const a=48*Math.exp(-Math.pow((u-(.35+.17*z))/.155,2))+
            51*Math.exp(-Math.pow((u-(.59-.10*z))/.16,2));
          const y=470+z*87-a*wing*(.64+.36*Math.cos(z*4.8))+
            12*Math.sin(u*11-z*5.7)*wing;
          pts.push([31+u*238+z*4,y]);
        }
        // Fill a thin sheet between rows to retain the layering of the contour.
        c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
        for(const [x,y] of pts)c.lineTo(x,y);
        c.lineTo(273,594);c.lineTo(32,594);c.closePath();
        c.fillStyle=night?'#102e42':'#e9f2eb';c.fill();
        path(pts,j%6===0?p.ink:p.teal,j%6===0?1.2:.8);
      }
      c.restore();
      line(32,573,271,573,p.mute,.8);
      for(let i=0;i<=20;i++){const x=32+i*11.95;line(x,573,x,573+(i%5===0?5:2),p.mute,.8);}
      text(31,593,'0',mono(10),p.mute);text(269,593,'4.60 s',mono(10),p.mute,'right');
    }
    function stationReadout(){
      line(28,612,275,612,p.pale,1);
      track(29,639,'CARRIER',10,1.5,p.mute);
      text(27,702,'18','500 69px Bahnschrift,"Segoe UI",sans-serif',p.ink);
      text(113,696,'Hz','italic 32px Georgia,serif',p.teal);
      text(274,666,'CHANNEL',mono(10),p.mute,'right');
      text(274,689,'LF  /  01',mono(14),p.ink,'right');
      line(28,720,275,720,p.ink,.9);
      track(29,748,'TRANSDUCER STATE',9.5,1.35,p.mute);
      dot(34,778,4.2,p.coral);
      text(47,785,night?'Listen':'Transmit',sans(31,550),p.ink);
      text(29,818,night?'RETURN SIGNAL':'OUTBOUND PULSE',mono(13),p.mute);
      for(let i=0;i<13;i++){
        const amp=(night?6:2)+Math.abs(Math.sin(i*1.32))*(i>2&&i<10?(night?17:10):3);
        line(196+i*6.35,785-amp/2,196+i*6.35,785+amp/2,i%4===0?p.coral:p.teal,2.2);
      }
    }
    if (visible.water) waterBack();
    if (visible.station) { sectionHeading(); stationHeading(); }
    if (visible.profile) callProfile();
    if (visible.station) stationReadout();
    return sheet;
  }

  const vs='attribute vec2 position;varying vec2 uv;void main(){uv=vec2(position.x*.5+.5,.5-position.y*.5);gl_Position=vec4(position,0.,1.);}';
  const fs=`
  precision highp float;
  varying vec2 uv;
  uniform sampler2D day,deep,person,dayLabel,deepLabel,sphereMask;
  uniform float t;
  uniform vec2 figures;
  uniform bool waterVisible,profileVisible,pathsVisible,waveVisible,meshVisible;
  uniform float meshPixel;
  const vec2 sz=vec2(1600.,900.);
  const float TAU=6.28318530718;
  const vec2 origin=vec2(304.,4.);
  const vec2 celSize=vec2(1296.,864.);
  ${window.atlasTriangleGridGLSL}
  float gauss(float x){return exp(-x*x);}
  float local(vec2 q,vec2 at,vec2 scale){vec2 v=(q-at)/scale;return exp(-dot(v,v));}
  vec2 movement(vec2 q,float a){
    vec2 d=vec2(0.,1.65*sin(a));
    float hair=smoothstep(.64,.97,q.x);
    d+=hair*vec2(7.*sin(a+q.y*5.2),10.*sin(a+q.x*5.5+q.y*1.8));
    float fluke=local(q,vec2(.13,.14),vec2(.215,.24));
    d+=fluke*vec2(5.*sin(a+.8),10.*sin(a+1.6));
    float skirt=local(q,vec2(.09,.65),vec2(.26,.32));
    d+=skirt*vec2(3.4*sin(a+q.y*3.),5.6*sin(a+q.x*6.+1.4));
    float hand=local(q,vec2(.448,.72),vec2(.16,.21));
    d+=hand*vec2(2.8*sin(a-.85),3.8*sin(a-.25));
    float ear=local(q,vec2(.75,.29),vec2(.10,.14));
    d+=ear*vec2(1.8*sin(a+.75),-2.5*sin(a+.75));
    return d;
  }
  void tint(inout vec3 color,inout float alpha,vec3 ink,float amount){
    color=mix(color,ink,amount);alpha=mix(alpha,1.,amount);
  }
  void glow(inout vec3 color,inout float alpha,vec3 emission){
    color+=emission;alpha=max(alpha,min(1.,max(emission.r,max(emission.g,emission.b))));
  }
  void acoustic(inout vec3 color,inout float alpha,vec2 p,vec2 center,vec2 scale,float tilt,float phase,float night,float front,float which){
    vec2 v=p-center;float co=cos(tilt),si=sin(tilt);
    vec2 q=vec2(v.x*co+v.y*si,-v.x*si+v.y*co)/scale;
    float dep=smoothstep(-.055,.055,q.y);
    float visible=front>.5?dep:1.-dep;
    float metric=length(q/max(length(q),.001)/scale);
    float dist=(length(q)-1.)/max(metric,.0001);
    vec3 rim=mix(vec3(.05,.51,.54),vec3(.40,.97,.92),night);
    if(which>.5)rim=mix(vec3(.34,.46,.80),vec3(.58,.75,1.),night);
    float shaft=gauss(dist/.94)*.72+gauss(dist/3.5)*(.09+night*.13);
    float at=atan(q.y,q.x);
    float travel=exp(-pow(2.*sin((at-phase)*.5)*12.,2.));
    float beam=gauss(dist/1.55)*travel*.75;
    vec2 bead=center+vec2(scale.x*cos(phase)*co-scale.y*sin(phase)*si,scale.x*cos(phase)*si+scale.y*sin(phase)*co);
    float bd=length(p-bead);
    tint(color,alpha,rim,clamp((shaft+beam)*visible,0.,.96));
    glow(color,alpha,rim*(.85*gauss(bd/2.8)+.25*gauss(bd/6.4))*visible);
  }
  void main(){
    vec2 p=uv*sz;
    float a=t*TAU/10.;
    vec2 lamp=vec2(705.06,723.06);
    vec2 source=origin+lamp*.84375+movement(lamp/vec2(1536.,1024.),a);
    vec2 echo=vec2(154.,464.);
    float inbound=step(6.8,t);
    float elapsed=t-mix(2.2,6.8,inbound);
    vec2 center=mix(source,echo,inbound);
    vec2 ell=mix(vec2(1.,1.04),vec2(.96,1.10),inbound);
    float dist=length((p-center)*ell);
    float rad=max(-200.,elapsed*1000.);
    float signedDist=dist-rad;
    float caught=(1.-smoothstep(-7.,7.,signedDist))*step(0.,elapsed);
    float n=mix(caught,1.-caught,inbound);
    vec4 sheet=mix(texture2D(day,uv),texture2D(deep,uv),n);
    vec3 base=sheet.rgb*sheet.a;
    float bay=step(303.,p.x)*step(p.y,867.8);
    vec2 C=vec2(987.,438.);
    float th=-.19+.012*sin(a);
    float th2=.19+.013*cos(a);
    vec2 r1=vec2(630.,262.+4.*sin(a)),r2=vec2(582.,188.+5.*cos(a));
    vec3 sea=base;float seaAlpha=sheet.a;
    if(pathsVisible){
      acoustic(sea,seaAlpha,p,C,r1,th,a-.4,n,0.,0.);
      acoustic(sea,seaAlpha,p,C+vec2(32.,58.),r2,th2,-a+2.8,n,0.,1.);
    }
    vec2 q0=(p-origin)/celSize;
    vec2 q=q0-movement(q0,a)/celSize;
    vec4 fg=texture2D(person,clamp(q,0.,1.));
    fg.a*=step(0.,q.x)*step(0.,q.y)*step(q.x,1.)*step(q.y,1.);
    vec3 dayCel=fg.rgb;
    float flesh=local(q,vec2(.603,.34),vec2(.13,.13))
      +local(q,vec2(.733,.335),vec2(.052,.084))
      +local(q,vec2(.37,.812),vec2(.14,.13));
    float skin=smoothstep(.005,.16,dayCel.r-dayCel.b);
    skin=max(skin,smoothstep(.13,.48,flesh)*smoothstep(-.075,.024,dayCel.r-dayCel.b)*smoothstep(.53,.85,dayCel.r));
    float white=smoothstep(.54,.94,min(dayCel.r,min(dayCel.g,dayCel.b)));
    float l=dot(dayCel,vec3(.23,.62,.15));
    vec3 deepCel=dayCel*vec3(.54,.71,.85)+vec3(.0,.029,.082)*(1.-l);
    deepCel+=vec3(.105,.09,.055)*white;
    deepCel=mix(deepCel,dayCel*vec3(.95,.895,.94)+vec3(.012,.004,.006),skin*.97);
    float neighbour=texture2D(person,q+vec2(-.0019,-.0027)).a;
    float rim=max(0.,fg.a-neighbour);
    deepCel+=vec3(.27,.72,.82)*rim;
    vec3 body=mix(dayCel,deepCel,n);
    float sheath=gauss(signedDist/14.)*step(0.,elapsed);
    if(waveVisible)body+=vec3(.20,.46,.52)*sheath*(.30+.5*white+.34*rim);
    float sphere=texture2D(sphereMask,q).a;
    float figureAlpha=clamp(fg.a*1.015,0.,1.)*mix(figures.x,figures.y,sphere);
    if(meshVisible){
      vec2 cells=vec2(36.,24.);
      float line=atlasTriangleGrid(q*cells,meshPixel*cells/celSize);
      body=mix(body,vec3(.20,.75,.97),.70*line*(1.-sphere));
    }
    tint(sea,seaAlpha,body,figureAlpha);
    if(pathsVisible){
      acoustic(sea,seaAlpha,p,C,r1,th,a-.4,n,1.,0.);
      acoustic(sea,seaAlpha,p,C+vec2(32.,58.),r2,th2,-a+2.8,n,1.,1.);
    }
    vec2 ds=p-source;
    float charge=gauss((t-2.17)/.28);
    float flash=.36+charge*1.5+.10*sin(a*3.);
    if(figures.y>.5)glow(sea,seaAlpha,vec3(1.,.42,.21)*flash*(.52*gauss(length(ds)/6.)+.21*gauss(length(ds)/17.)+.38*gauss(ds.y/1.4)*gauss(ds.x/(19.+charge*80.))));
    // Translucent water specks drifting over the near ray.
    if(waterVisible)for(int i=0;i<11;i++){
      float f=float(i);
      vec2 s=vec2(350.+mod(f*171.3,1215.)+4.*sin(a+f),72.+mod(f*137.1,750.)+5.*cos(a+f));
      vec2 v=p-s;float dd=length(v);
      glow(sea,seaAlpha,vec3(.44,.72,.79)*(.27+n*.45)*gauss(dd/(1.15+mod(f,3.)*.5)));
    }
    vec3 color=mix(base,sea,bay);float alpha=mix(sheet.a,seaAlpha,bay);
    // A luminous tracing cursor crosses the stacked call spectrum.
    float plot=step(30.,p.x)*step(p.x,274.)*step(383.,p.y)*step(p.y,571.);
    float cursor=152.+116.*sin(a-.31);
    if(profileVisible)tint(color,alpha,mix(vec3(.03,.56,.56),vec3(.46,.98,.88),n),plot*gauss((p.x-cursor)/1.05)*(.18+.36*n));
    float call=gauss((t-6.8)/.38);
    float dd=length(p-echo);
    if(profileVisible)glow(color,alpha,vec3(.40,.88,.77)*call*(gauss(dd/5.)+.24*gauss(dd/19.)+.6*gauss((dd-10.)/1.)));
    if(waveVisible && p.y<868.){
      vec3 band=mix(vec3(.40,.92,.99),vec3(.77,1.,.90),inbound);
      float front=gauss(signedDist/2.0)*.90+gauss(signedDist/9.)*.27+gauss(signedDist/31.)*.105;
      float trail=gauss((signedDist+12.)/1.4)*.19;
      glow(color,alpha,band*(front+trail)*step(0.,elapsed));
    }
    if(waveVisible){
      vec4 footer=mix(texture2D(dayLabel,uv),texture2D(deepLabel,uv),n);
      tint(color,alpha,footer.rgb,footer.a);
      if(p.y>879.&&p.y<891.&&abs(p.x-(437.+420.*(1.-cos(a))))<1.45)tint(color,alpha,mix(vec3(.8,.26,.19),vec3(1.,.63,.54),n),1.);
    }
    gl_FragColor=vec4(color/max(alpha,.00001),alpha);
  }`;
  function shader(type,src){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const timeUniform=gl.getUniformLocation(program,'t');
  const flags=Object.fromEntries(['water','profile','paths','wave'].map(key=>[key,gl.getUniformLocation(program,key+'Visible')]));
  const figuresUniform=gl.getUniformLocation(program,'figures');
  const meshUniform=gl.getUniformLocation(program,'meshVisible');
  const meshPixelUniform=gl.getUniformLocation(program,'meshPixel');
  const textures=[];
  function texture(name,unit,source){
    const tex=textures[unit] ||= gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    gl.uniform1i(gl.getUniformLocation(program,name),unit);
  }
  let current=0,start=0,running=false,raf=0,notify;
  new ResizeObserver(([entry])=>{
    gl.uniform1f(meshPixelUniform,W/Math.max(1,entry.contentRect.width));
    if(visible.showMesh)draw(current);
  }).observe(canvas);
  function draw(t){current=((t%duration)+duration)%duration;gl.uniform1f(timeUniform,current);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);notify?.(current);}
  function tick(now){draw((now-start)/1000);raf=requestAnimationFrame(tick);}
  function pause(){running=false;cancelAnimationFrame(raf);}
  function seek(t){pause();draw(t);return current;}
  function play(){if(!running){running=true;start=performance.now()-current*1000;raf=requestAnimationFrame(tick);}}
  function resize(w,h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);draw(current);}
  function glassMask() {
    const mask=document.createElement('canvas');mask.width=1536;mask.height=1024;
    // Visible glass in the hand crop, including the gaps between the fingers.
    const c=mask.getContext('2d');c.translate(394,490);
    c.fill(new Path2D('M192 100C242 67 311 70 355 104C398 134 416 197 404 258Q389 246 377 270Q370 283 366 305L361 311Q365 293 347 291C326 287 311 314 298 341Q285 344 272 345C280 328 284 313 273 308C255 299 238 311 217 333Q198 326 183 311C198 293 213 278 199 267Q186 254 152 276C134 244 130 198 147 158C168 151 192 129 192 100Z'));
    return mask;
  }
  let sheetMode;
  function redraw() {
    const mode=Number(visible.water)+2*Number(visible.profile)+4*Number(visible.station);
    if(mode!==sheetMode){
      texture('day',0,makeSheet(false,false));texture('deep',1,makeSheet(true,false));sheetMode=mode;
    }
    for(const [key,location] of Object.entries(flags))gl.uniform1i(location,Number(visible[key]));
    gl.uniform2f(figuresUniform,Number(visible.person),Number(visible.sphere));
    gl.uniform1i(meshUniform,Number(visible.showMesh && visible.person));
    draw(current);
  }
  async function decode(url){
    const img=new Image();img.crossOrigin='anonymous';img.src=url;await img.decode();return img;
  }
  const ready=(async()=>{
    const path='assets/deepseek.webp';
    const hero=await (window.AtlasAssets ? AtlasAssets.load(path,decode) : decode(path));
    texture('person',2,hero);
    texture('dayLabel',3,makeSheet(false,true));texture('deepLabel',4,makeSheet(true,true));
    texture('sphereMask',5,glassMask());redraw();
    resize(1920,1080);
    const fixed=new URLSearchParams(location.search).get('t');
    seek(fixed===null?0:Number(fixed));
    if(fixed===null&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play();
    notify=window.installStudyInspector({
      layers,meshLayers:['person'],state:visible,duration,aspect:'16 / 9',
      assetNote:'观测员与玻璃球按手指的遮挡边界分层。人物三角网格使用与发丝、手和鲸尾相同的纹理位移坐标；玻璃球可独立查看。',
      redraw,setTime(seconds){draw(seconds);if(running)start=performance.now()-current*1000;},
      setPlaying(value){if(value)play();else pause();},getTime:()=>current,isPlaying:()=>running
    });
  })();
  window.poster={duration,ready,seek,play,pause,resize,canvas,getTime:()=>current};
  addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();running?pause():play();}});
})();
