(() => {
  const W=1600,H=900,D=10,TAU=Math.PI*2;
  const canvas=document.querySelector('main canvas');
  const params=new URLSearchParams(location.search);
  const pixels=Number(params.get('w')) || Math.min(1920,Math.max(960,Math.round(canvas.clientWidth*devicePixelRatio)));
  canvas.width=pixels;canvas.height=Math.round(pixels*H/W);
  const g=canvas.getContext('2d');
  const px=canvas.width/W;
  const layers=[
    {id:'field',title:'L1 · 校准底场',desc:'冷白与靛蓝底色、叠光和稀疏星点构成观测底场。',kind:'code',tag:'代码'},
    {id:'facets',title:'L2 · 放大晶面',desc:'背景方解石的三个切面、细纹、轮廓与光轴刻度。',kind:'code',tag:'代码'},
    {id:'rays',title:'L3 · 入射与分光路径',desc:'后侧入射线、由晶体射向接收面的两束光，以及在人物前后穿插的弧线。',kind:'code',tag:'代码'},
    {id:'person',title:'L4 · 持晶观测员',desc:'人物的透明原画与网格微动，皮肤、衣料和发丝随波前分别换光。',kind:'bitmap',tag:'位图 + 网格'},
    {id:'crystal',title:'L5 · 手中方解石与接收面',desc:'从角色原画分出的真实晶体、晶面反光，以及接收面上的标尺和双光斑。',kind:'bitmap',tag:'位图 + 光效'},
    {id:'profile',title:'L6 · 双像强度剖面',desc:'焦面读数从单峰分为双峰，曲线、峰标与间距使用同一组测光参数。',kind:'code',tag:'代码'},
    {id:'telemetry',title:'L7 · 观测标注与波前',desc:'题字、状态栏、时标和经过画面的明暗波前亮边。',kind:'code',tag:'代码'}
  ];
  const visible=Object.fromEntries(layers.map(layer=>[layer.id,true]));
  visible.checker=false;
  visible.showMesh=false;
  const colors=[
    {ink:'#19253e',mid:'#425675',soft:'#7689a6',rule:'#aabacf',blue:'#425ad0',violet:'#8c51ba',bright:'#527bf9',panel:'#eaf0f7',faint:'rgba(57,82,133,.17)'},
    {ink:'#e6edff',mid:'#a8b8df',soft:'#8a9bbb',rule:'#475775',blue:'#92a8ff',violet:'#efafff',bright:'#a9d9ff',panel:'#111b35',faint:'rgba(169,191,249,.21)'}
  ];
  const clamp=t=>Math.max(0,Math.min(1,t));
  function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
  function line(c,pts,color,w=1,dash=[]){
    c.save();c.strokeStyle=color;c.lineWidth=w;c.setLineDash(dash);c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.stroke();c.restore();
  }
  function poly(c,pts,fill,stroke,w=1){
    c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
  function label(c,s,x,y,size,col,opts={}){
    c.save();c.fillStyle=col;c.textAlign=opts.align||'left';c.textBaseline='alphabetic';
    c.font=(opts.weight||'400')+' '+size+'px '+(opts.family||'Consolas, monospace');
    if(opts.track)c.letterSpacing=opts.track+'px';
    c.fillText(s,x,y);c.restore();
  }
  function glow(c,x,y,rx,ry,stops){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const rad=c.createRadialGradient(0,0,0,0,0,1);for(const [p,v] of stops)rad.addColorStop(p,v);
    c.fillStyle=rad;c.fillRect(-1,-1,2,2);c.restore();
  }
  function diamond(c,x,y,rx,ry,fill,stroke){
    poly(c,[[x,y-ry],[x+rx,y],[x,y+ry],[x-rx,y]],fill,stroke);
  }
  function spark(c,x,y,r,color){
    const inner=r*.14;poly(c,[[x,y-r],[x+inner,y-inner],[x+r*.80,y],[x+inner,y+inner],[x,y+r],[x-inner,y+inner],[x-r*.80,y],[x-inner,y-inner]],color);
  }
  const receiver={x:289,y:468};
  function charge(t,start){const d=t-start;return Math.exp(-Math.pow((d+.05)/.27,2))}
  function state(t){
    const phase=t/D, prism=GeminiPortrait.crystal(phase);
    const split=smooth(2.54,3.74,t)*(1-smooth(7.05,7.94,t));
    return {t,phase,prism,split,atPrism:charge(t,3),atSensor:charge(t,7.94)};
  }
  function field(c,n){
    const p=colors[+n];
    const bg=c.createLinearGradient(0,0,1470,860);
    (n?[[0,'#0b1124'],[.35,'#121c38'],[.63,'#10142e'],[1,'#18294e']]:[[0,'#fcfdff'],[.32,'#f5f8fc'],[.65,'#e7ecf8'],[1,'#dae9f8']]).forEach(v=>bg.addColorStop(...v));
    c.fillStyle=bg;c.fillRect(0,0,W,H);
    glow(c,1092,133,564,422,[[0,n?'#3a397a':'#f8efff'],[1,n?'rgba(48,46,102,0)':'rgba(251,243,255,0)']]);
    glow(c,406,511,462,415,[[0,n?'rgba(45,68,124,.39)':'rgba(202,225,255,.62)'],[1,n?'rgba(36,49,103,0)':'rgba(203,225,255,0)']]);
    c.save();c.beginPath();c.rect(260,0,1340,855);c.clip();
    for(let i=0;i<143;i++){
      const x=268+((i*617.31+197)%1330),y=(i*237.17+i*i*13.19)%847;
      dot(c,x,y,i%13===0?1.55:.65,n?(i%4===0?'#b9c9f3':'#69799c'):(i%4===0?'#8797b0':'#c1cddd'));
      if(i%29===0){line(c,[[x-4,y],[x+4,y]],p.rule,.7);line(c,[[x,y-4],[x,y+4]],p.rule,.7)}
    }
    c.restore();
  }
  function facets(c,n){
    const p=colors[+n];
    const A=[428,158],B=[854,-21],C=[1127,95],K=[703,275],E=[459,490],F=[736,609],G=[1160,428];
    const top=c.createLinearGradient(400,0,925,245);
    (n?[[0,'#152954'],[.46,'#35478b'],[.82,'#4b4a95'],[1,'#6e619d']]:[[0,'#e1f4ff'],[.33,'#94b4ee'],[.73,'#a7aaeb'],[1,'#e5dafa']]).forEach(v=>top.addColorStop(...v));
    const left=c.createLinearGradient(454,160,753,470);
    (n?[[0,'#1b315f'],[.4,'#283e83'],[.72,'#26367d'],[1,'#392f6b']]:[[0,'#cedcf7'],[.35,'#c5cefb'],[.76,'#a2b7ee'],[1,'#afb7f0']]).forEach(v=>left.addColorStop(...v));
    const right=c.createLinearGradient(705,280,1170,360);
    (n?[[0,'#253b7c'],[.45,'#142e62'],[1,'#142244']]:[[0,'#e1f3ff'],[.43,'#9dbbea'],[1,'#b8caed']]).forEach(v=>right.addColorStop(...v));
    const rim=n?'#8c94fd':'#929ed8';
    poly(c,[A,B,C,K],top,rim,1.2);poly(c,[A,K,F,E],left,rim,.9);poly(c,[K,C,G,F],right,rim,.9);
    c.save();c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...C);c.lineTo(...K);c.closePath();c.clip();
    for(let i=0;i<20;i++){
      const x=255+i*49;
      line(c,[[x,288],[x+745,-32]],i%4===0?(n?'#8a9eed':'#ecf6ff'):(n?'rgba(162,177,255,.36)':'rgba(237,251,255,.54)'),i%4===0?1.1:.65);
    }c.restore();
    line(c,[[377,162],[842,-37]],p.soft,.64,[4,7]);
    line(c,[[420,188],[447,466]],p.soft,.7);
    for(let i=0;i<=22;i++){
      const f=i/22,x=421+25*f,y=190+273*f,w=i%5===0?9:4.5;
      line(c,[[x-w,y+2.5],[x,y]],p.soft,.65);
    }
    for(const [x,y] of [A,K,F,G])dot(c,x,y,2.2,n?'#cad3ff':'#7483bb');
  }
  function rearArc(c,n){
    const p=colors[+n];
    const color=n?'rgba(157,186,255,.45)':'rgba(110,134,191,.60)';
    c.save();c.translate(898,456);c.rotate(-.21);c.beginPath();c.ellipse(0,0,648,256,0,Math.PI*1.02,Math.PI*1.94);c.strokeStyle=color;c.lineWidth=1.1;c.stroke();c.restore();
    line(c,[[1179,53],[1216,53],[1227,43]],p.faint,.8);
  }
  function logo(c,p){
    c.save();c.translate(45,51);poly(c,[[0,0],[13,-10],[26,-1],[13,9]],null,p.ink,1.8);
    poly(c,[[9,3],[23,-7],[34,1],[21,11]],null,p.blue,1.6);c.restore();
    label(c,'GEMINI',94,53,18,p.ink,{weight:'700',family:'Bahnschrift, Segoe UI, sans-serif',track:1.5});
    label(c,'OPTICAL STUDIES',95,69,10,p.mid,{track:1.25});
    line(c,[[45,93],[234,93]],p.rule,.8);line(c,[[45,93],[94,93]],p.blue,2.1);
  }
  function title(c,n){
    const p=colors[+n];logo(c,p);
    label(c,'PLATE  02     /     CaCO₃',45,162,13,p.mid);
    label(c,'Double',40,237,75,p.ink,{weight:'350',family:'"Segoe UI", Arial, sans-serif',track:-3.9});
    label(c,'Refraction',40,305,75,p.ink,{weight:'650',family:'"Segoe UI", Arial, sans-serif',track:-4.4});
    label(c,'GUIDE-STAR PHOTOMETRY',45,355,15,p.ink,{weight:'500',track:1.55});
    line(c,[[47,383],[177,383]],p.rule,.8);
    label(c,'CALCITE   /   01',46,407,12,p.mid,{track:.8});
    label(c,'OPTIC AXIS',439,87,11,p.mid,{track:.6});line(c,[[439,97],[472,97],[495,124]],p.soft,.8);
    label(c,'G / 02',1550,50,14,p.ink,{align:'right',weight:'600'});
    line(c,[[1489,62],[1550,62]],p.mid,.8);
  }
  function recording(c,n,s){
    const p=colors[+n],x0=46,x1=227,y0=646,y1=763,mid=137;
    label(c,'INTENSITY PROFILE',x0,598,13,p.ink,{weight:'700',track:.8});
    label(c,'FOCAL PLANE',x0,620,11,p.mid,{track:.7});
    line(c,[[x0,y0],[x0,y1],[x1,y1]],p.mid,.8);
    for(let i=0;i<=4;i++){
      const y=y1-(y1-y0)*i/4;line(c,[[x0,y],[x0+4,y]],p.mid,.7);
      if(i>0)line(c,[[x0+6,y],[x1,y]],p.faint,.65,[1,5]);
    }
    for(let i=0;i<=12;i++){const x=x0+(x1-x0)*i/12;line(c,[[x,y1],[x,y1+(i%3===0?7:3)]],p.mid,.7)}
    const spread=s.split*29;
    const peak=(x,center)=>Math.exp(-Math.pow((x-center)/(11.3+1.4*s.split),2));
    const pts=[];
    for(let i=0;i<=181;i++){
      const x=x0+i,y=y1-5-100*(.51*peak(x,mid-spread)+.49*peak(x,mid+spread));
      pts.push([x,y]);
    }
    poly(c,[[x0,y1],...pts,[x1,y1]],n?'rgba(148,159,255,.13)':'rgba(93,112,234,.12)');
    line(c,pts,p.blue,2.0);
    const y=y1-5-100*(.51+.49*peak(mid-spread,mid+spread));
    dot(c,mid-spread,y,2.5,p.blue);
    if(s.split>.27){dot(c,mid+spread,y+.9,2.4,p.violet);label(c,'o',mid-spread-1,y-9,14,p.mid,{align:'center'});label(c,'e',mid+spread+1,y-9,14,p.mid,{align:'center'})}
    label(c,'−1',x0,788,11,p.mid);label(c,'0',mid,788,11,p.mid,{align:'center'});label(c,'+1',x1,788,11,p.mid,{align:'right'});
    label(c,'Δx',x0,831,17,p.ink,{weight:'600'});label(c,(s.split*.64).toFixed(2)+' mm',x1,831,17,p.ink,{align:'right'});
    line(c,[[x0,806],[x1,806]],p.rule,.8);
    line(c,[[254,574],[254,855]],p.rule,.85);
  }
  function capturePlane(c,n,s){
    const p=colors[+n],x=receiver.x,y=receiver.y,spread=33*s.split,halo=s.atSensor;
    line(c,[[x,y-62],[x,y+67]],p.mid,1.1);
    for(let j=-5;j<=5;j++)line(c,[[x-(j%2?5:9),y+j*11],[x-2,y+j*11]],p.soft,.72);
    line(c,[[x-17,y+60],[x-34,y+73],[x-90,y+73]],p.soft,.8);
    label(c,'SENSOR',x-36,y+92,11,p.mid,{align:'right',track:.8});
    for(const [dy,co] of [[-spread,p.bright],[spread,p.violet]]){
      glow(c,x,y+dy,12+halo*36,9+halo*28,[[0,n?'rgba(232,232,255,.94)':'rgba(250,250,255,1)'],[.23,n?'rgba(148,166,255,.8)':'rgba(167,155,255,.66)'],[1,'rgba(145,154,255,0)']]);
      dot(c,x,y+dy,n?2.5:2.1,co);
    }
    if(s.split>.35){label(c,'o',x+13,y-spread-7,14,p.blue);label(c,'e',x+13,y+spread+17,14,p.violet)}
  }
  function rearRay(c,n,s){
    const p=colors[+n],k=s.prism;
    line(c,[[1650,-35],[k.x,k.y]],n?'rgba(177,198,255,.69)':'rgba(96,110,192,.61)',1.25);
    line(c,[[1585,-15],[k.x,k.y+4]],p.faint,.7);
  }
  function outgoing(c,n,s){
    const p=colors[+n],k=s.prism,sp=s.split*33;
    for(const [dy,col] of [[sp,n?'rgba(218,165,255,.91)':'rgba(152,101,193,.74)'],[-sp,n?'rgba(168,210,255,.96)':'rgba(74,106,208,.82)']]){
      const pts=[[k.x,k.y],[receiver.x,receiver.y+dy]];
      if(n){line(c,pts,'rgba(153,175,255,.10)',6.3)}
      line(c,pts,col,1.14);
      const f=(s.phase*2+.21+(dy>0?.52:0))%1,xx=k.x+(receiver.x-k.x)*f,yy=k.y+(receiver.y+dy-k.y)*f;
      if(n)dot(c,xx,yy,1.8,'#eff5ff');
    }
  }
  function crystalGlow(c,n,s){
    const k=s.prism;
    const b=s.atPrism+.23+.11*Math.sin(s.phase*TAU*2+.1);
    glow(c,k.x,k.y,29+b*15,22+b*14,[[0,'rgba(255,255,255,.8)'],[.23,n?'rgba(172,188,255,.60)':'rgba(197,207,255,.44)'],[1,'rgba(178,187,255,0)']]);
    spark(c,k.x,k.y,6.8+8*b,n?'#f3f9ff':'#fff');
    if(s.atPrism>.01){line(c,[[k.x-37*b,k.y+6*b],[k.x+41*b,k.y-6*b]],'rgba(248,248,255,'+s.atPrism*.85+')',1.0)}
  }
  function frontArc(c,n){
    const p=colors[+n];
    c.save();c.translate(898,456);c.rotate(-.21);c.beginPath();c.ellipse(0,0,648,256,0,.03,2.38);
    c.strokeStyle=n?'rgba(188,207,255,.69)':'rgba(252,253,255,.77)';c.lineWidth=1.3;c.stroke();
    c.beginPath();c.ellipse(0,0,652,259,0,.38,1.13);c.lineWidth=.65;c.stroke();
    for(const ang of [.49,1.02,1.58,2.11]){
      const x=648*Math.cos(ang),y=256*Math.sin(ang);line(c,[[x-3,y-4],[x+3,y+4]],n?'#c6d8ff':'#fbfbff',1);
    }c.restore();
  }
  function foot(c,n,s){
    const p=colors[+n],y=857;
    c.fillStyle=n?'#0b1329':'#f5f8fd';c.fillRect(0,y,W,H-y);line(c,[[0,y],[W,y]],p.rule,1);
    diamond(c,50,878,5.5,5.5,n?p.violet:p.blue);
    label(c,n?'SPLIT FIELD':'AXIAL FIELD',67,884,14,p.ink,{weight:'700',track:1.0});
    label(c,n?'2 IMAGES':'1 IMAGE',193,884,11,p.mid,{track:.25});
    line(c,[[255,868],[255,889]],p.rule,.7);
    label(c,'GEMINI  /  STELLAR PHOTOMETRY',276,884,12,p.mid,{track:.7});
    const start=872,end=1318;
    line(c,[[start,879],[end,879]],p.rule,.75);
    for(let i=0;i<=50;i++){
      const x=start+(end-start)*i/50,h=i%5===0?5:2;
      line(c,[[x,879-h],[x,879+h]],p.soft,.7);
    }
    const x=start+(end-start)*s.phase;poly(c,[[x,876],[x-3.1,869],[x+3.1,869]],p.blue);
    label(c,'T + '+s.t.toFixed(2).padStart(5,'0')+' s',1550,884,14,p.ink,{align:'right'});
  }
  function buildBase(n){
    const staticCanvas=document.createElement('canvas');staticCanvas.width=canvas.width;staticCanvas.height=canvas.height;
    const c=staticCanvas.getContext('2d');c.scale(px,px);
    if(visible.field)field(c,n);
    if(visible.facets)facets(c,n);
    if(visible.rays)rearArc(c,n);
    return staticCanvas;
  }
  let cache=[buildBase(false),buildBase(true)];
  let paintPortrait;
  function scene(c,n,s){
    if(!visible.field)c.clearRect(0,0,c.canvas.width/px,c.canvas.height/px);
    c.drawImage(cache[+n],0,0,W,H);
    if(visible.rays)rearRay(c,n,s);
    if(visible.person || visible.crystal)paintPortrait(c,n,s.phase,s.atPrism,visible.person,visible.crystal,visible.showMesh,meshPixel);
    if(visible.rays)outgoing(c,n,s);
    if(visible.crystal)crystalGlow(c,n,s);
    if(visible.rays)frontArc(c,n);
    if(visible.crystal)capturePlane(c,n,s);
    if(visible.telemetry)title(c,n);
    if(visible.profile)recording(c,n,s);
    if(visible.telemetry)foot(c,n,s);
  }
  function surface(alpha){
    const buffer=document.createElement('canvas');buffer.width=canvas.width;buffer.height=canvas.height;
    const ctx=buffer.getContext('2d',{alpha});ctx.scale(px,px);return ctx;
  }
  // An opaque drawing surface retains subpixel text when the optical field is visible.
  let opaque=visible.field, target=surface(!opaque), other=surface(!opaque);
  function wave(c,s,start,duration,center,outDark){
    const t=clamp((s.t-start)/duration),maxR=Math.max(...[[0,0],[W,0],[W,H],[0,H]].map(v=>Math.hypot((v[0]-center.x)/1.1,(v[1]-center.y)/.83)))+36;
    const radius=(.20*t+.80*smooth(0,1,t))*maxR+.01;
    scene(other,outDark,s);
    c.save();c.beginPath();c.ellipse(center.x,center.y,radius*1.1,radius*.83,0,0,TAU);c.clip();
    if(!visible.field)c.globalCompositeOperation='copy';
    c.drawImage(other.canvas,0,0,W,H);c.restore();
    if(!visible.telemetry)return;
    c.save();c.translate(center.x,center.y);c.scale(1.1,.83);
    const strength=Math.min(1,t*18,(1-t)*12);
    const rad=c.createRadialGradient(0,0,Math.max(0,radius-22),0,0,radius+18);
    const rgb=outDark?'140,158,255':'224,234,255';
    for(const [at,a] of [[0,0],[.31,.14],[.48,.57],[.54,.93],[.62,.34],[1,0]])rad.addColorStop(at,'rgba('+rgb+','+a*strength+')');
    c.fillStyle=rad;c.beginPath();c.arc(0,0,radius+18,0,TAU);c.fill();
    c.strokeStyle='rgba(250,250,255,'+strength*.83+')';c.lineWidth=1.4;c.beginPath();c.arc(0,0,radius,0,TAU);c.stroke();c.restore();
  }
  let time=Number(params.get('t'))||0,raf=0,baseTime,playing=false,notify;
  let meshPixel=W/Math.max(1,canvas.clientWidth);
  new ResizeObserver(([entry])=>{
    meshPixel=W/Math.max(1,entry.contentRect.width);
    if(visible.showMesh && paintPortrait)render(time);
  }).observe(canvas);
  function render(t){
    time=((Number(t)%D)+D)%D;const s=state(time);
    const open=time>=3&&time<4.28,close=time>=7.94&&time<9.26;
    scene(target,time>=4.28&&time<9.26,s);
    if(open)wave(target,s,3,1.28,s.prism,true);
    if(close)wave(target,s,7.94,1.32,receiver,false);
    g.globalCompositeOperation='copy';g.drawImage(target.canvas,0,0);
    notify?.(time);
  }
  function loop(now){if(baseTime==null)baseTime=now-time*1000;render((now-baseTime)/1000);raf=requestAnimationFrame(loop)}
  function setPlaying(value){playing=Boolean(value);cancelAnimationFrame(raf);baseTime=null;if(playing)raf=requestAnimationFrame(loop)}
  const ready=AtlasMaterialLoading.run(GeminiPortrait.prepare(),draw=>{
    paintPortrait=draw;render(time);document.documentElement.dataset.ready='yes';
    if(!params.has('t')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)setPlaying(true);
    notify=window.installStudyInspector({
      layers,meshLayers:['person'],state:visible,duration:D,aspect:'16 / 9',
      assetNote:'人物和方解石共用一张透明原画，晶体按指尖遮挡分出。开启网格可查看人物实际形变的三角形边线。晶面、光路、双峰曲线、标注和波前实时绘制。',
      redraw(){
        if(opaque!==visible.field){
          opaque=visible.field;target=surface(!opaque);other=surface(!opaque);
        }
        cache=[buildBase(false),buildBase(true)];render(time);
      },
      setTime(seconds){baseTime=null;render(seconds)},
      setPlaying,getTime:()=>time,isPlaying:()=>playing
    });
  });
  window.__motion={duration:D,ready,seek(t){setPlaying(false);render(t)},play(){setPlaying(true)},pause(){setPlaying(false)},get time(){return time},canvas};
  document.addEventListener('keydown',e=>{if(e.code==='Space'&&paintPortrait){e.preventDefault();setPlaying(!playing)}});
})();
