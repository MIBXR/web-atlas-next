(() => {
  const q=id=>document.getElementById(id);
  const tau=2*Math.PI;
  const limit=x=>Math.max(0,Math.min(1,x));
  const ease=(a,b,x)=>{const u=limit((x-a)/(b-a));return u*u*(3-2*u);};
  const path=(d,attrs='')=>'<path d="'+d+'" '+attrs+'/>';
  const circle=(r,attrs)=>'<circle r="'+r+'" '+attrs+'/>';
  const span=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');

  q('grooves').innerHTML=span(100,i=>{
    const r=133+i*5.27;
    return circle(r,'stroke="var(--groove)" stroke-width="'+(i%11===0?2.45:.95)+'" opacity="'+(.32+.4*(.5+.5*Math.cos(i*1.749)))+'"');
  });
  q('flecks').innerHTML=span(74,i=>{
    const r=165+i*6.62, a=.46+.22*Math.sin(i*.15), b=a+.045+.19*(.5+.5*Math.sin(i*2.6));
    return path('M'+(r*Math.cos(a))+' '+(r*Math.sin(a))+'A'+r+' '+r+' 0 0 1 '+(r*Math.cos(b))+' '+(r*Math.sin(b)),
      'stroke="var(--ivory)" stroke-width="1.7" opacity="'+(.13+i%7*.025)+'"');
  })+span(53,i=>{
    const r=247+i*7.1,a=3.78+.2*Math.sin(i*.08),b=a+.18+.26*(.5+.5*Math.cos(i*1.88));
    return path('M'+r*Math.cos(a)+' '+r*Math.sin(a)+'A'+r+' '+r+' 0 0 1 '+r*Math.cos(b)+' '+r*Math.sin(b),
      'stroke="var(--ivory)" stroke-width="1.5" opacity=".19"');
  });
  q('wake-lines').innerHTML=span(19,i=>{
    const y=570+i*9, z=i*2.4;
    return path('M-60 '+y+' C140 '+(y-13)+' 250 '+(y+4)+' 387 '+(y-11-z)+' S615 '+(y-73+z)+' 738 '+(y-88-z)+' S977 '+(y+105)+' 1206 '+(y-42)+' S1450 '+(y+25)+' 1540 '+(y-47),
      'stroke-width="'+(i%5===0?1.8:1)+'" opacity="'+(.29+(i%4)*.07)+'"');
  });

  const env=Array.from(TAPE_RMS,x=>1.4+14.2*x/255);
  const outline=env.map((y,i)=>(i?'L':'M')+(i*537/(env.length-1)).toFixed(2)+' '+(-y).toFixed(2));
  for(let i=env.length-1;i>=0;i--) outline.push('L'+(i*537/(env.length-1)).toFixed(2)+' '+env[i].toFixed(2));
  q('envelope').setAttribute('d',outline.join('')+'Z');
  const fg=document.querySelector('.furniture');
  const machinery=document.createElementNS('http://www.w3.org/2000/svg','g');
  machinery.setAttribute('clip-path','url(#print-window)');
  machinery.append(q('contact'),q('tonearm')); fg.prepend(machinery);
  q('tonearm').innerHTML=`
    <path id="arm-shadow" fill="none" stroke="#0c2433" stroke-opacity=".34" stroke-width="17" stroke-linecap="round"/>
    <path id="arm-edge" fill="none" stroke="#202b2b" stroke-width="13" stroke-linecap="round"/>
    <path id="arm-steel" fill="none" stroke="#ded4ac" stroke-width="8.7" stroke-linecap="round"/>
    <path id="arm-shine" fill="none" stroke="#fff3d2" stroke-width="2.2" stroke-linecap="round"/>
    <g transform="translate(895 899)">
      <ellipse rx="45" ry="29" fill="#183340" stroke="#c4b28d" stroke-width="2"/>
      <ellipse cy="-6" rx="36" ry="21" fill="#c6bf9c" stroke="#25363b" stroke-width="3"/>
      <ellipse cy="-9" rx="25" ry="14" fill="#39535a" stroke="#26383b" stroke-width="2"/>
      <ellipse cy="-12" rx="11" ry="6" fill="#e5dfbd"/>
    </g>
    <g id="cartridge" stroke-linejoin="round">
      <path d="m-11 12 11 2-8 12-3 1z" fill="#d3bfa4" stroke="#1d313a" stroke-width="2"/>
      <path d="m-17 3 10-7 49 4 17 9-15 9-52-4z" fill="#f0dfbb" stroke="#1b2e38" stroke-width="3"/>
      <path d="m-8 14 52 4 15-9-49 1-25-7z" fill="#333e43"/>
      <path d="m-6 14 21 2-4 6-15-3z" fill="#b64431" stroke="#22353a" stroke-width="1.5"/>
      <path d="m5 2 11 1m2 1 10 1m3 1 8 1" stroke="#41545a" stroke-width="2"/>
      <path d="m28 5-29-14-12 2" fill="none" stroke="#182e39" stroke-width="4.5" stroke-linecap="round"/>
      <path d="m27 3-28-14-10 2" fill="none" stroke="#dfd6b2" stroke-width="2" stroke-linecap="round"/>
    </g>`;
  q('contact').innerHTML=span(3,i=>'<ellipse id="vibe-'+i+'" fill="none" stroke="#fff0bb" stroke-width="1.65"/>');
  function needle(state){
    const x=621+state.handX,y=865+state.handY;
    q('cartridge').setAttribute('transform','translate('+x+' '+y+')');
    const arm=(offset)=>'M895 '+(886+offset)+' C877 '+(880+offset)+' 845 '+(872+offset)+' 810 '+(869+offset)+' L'+(x+88)+' '+(y+13+offset)+' Q'+(x+70)+' '+(y+12+offset)+' '+(x+44)+' '+(y+5+offset);
    q('arm-shadow').setAttribute('d',arm(6));q('arm-edge').setAttribute('d',arm(0));
    q('arm-steel').setAttribute('d',arm(-1));q('arm-shine').setAttribute('d',arm(-3));
    for(let i=0;i<3;i++){
      const el=q('vibe-'+i),v=(state.t*1.15+i/3)%1;
      el.setAttribute('cx',x-9);el.setAttribute('cy',y+27);
      el.setAttribute('rx',3+v*61);el.setAttribute('ry',1.5+v*18);
      el.setAttribute('opacity',state.song*(1-v)*(.51+.47*state.level));
    }
  }
  function sector(start,end){
    if(end-start<.0001)return '';
    if(end-start>.9999)return 'M0 0H1440V1000H0Z';
    const radius=1820, n=25;
    const p=(rad,turn)=>{
      const angle=-.02-.29*Math.exp(-rad/650)-tau*turn;
      return (254+rad*Math.cos(angle)).toFixed(2)+' '+(864+rad*Math.sin(angle)).toFixed(2);
    };
    const s=['M254 864'];
    for(let i=1;i<=n;i++)s.push('L'+p(radius*i/n,start));
    s.push('A'+radius+' '+radius+' 0 '+(end-start>.5?1:0)+' 0 '+p(radius,end));
    for(let i=n-1;i>=0;i--)s.push('L'+p(radius*i/n,end));
    return s.join('')+'Z';
  }
  const duration=12;
  const search=new URLSearchParams(location.search);
  const layers=[
    {id:'overprint',title:'L7 · 套印与回放读数',desc:'唱针落下后，朱红墨版从盘心旋入。底栏读针沿鲸歌曲线移动；抬针时墨版退去。',kind:'code',tag:'SVG + 遮罩'},
    {id:'whale',title:'L6 · 座头鲸',desc:'鲸头从唱片边缘显出，肩、鳍和尾沿断墨边依次浮现。胸鳍和尾鳍以不同的幅度摆动。',kind:'bitmap',tag:'位图 + 网格'},
    {id:'engineer',title:'L5 · 监听员',desc:'身体、发梢和托住耳机的头部随试听动作轻摆，前手随唱针下降。红版经过时，面颊和围裙转暖。',kind:'bitmap',tag:'位图 + 网格'},
    {id:'stylus',title:'L4 · 唱臂与接触纹',desc:'唱头跟随指尖落向沟槽并向内偏移，针尖处的细椭圆按鲸歌曲线的短时能量起伏。',kind:'code',tag:'SVG'},
    {id:'record',title:'L3 · 唱片与沟槽',desc:'唱片从左下伸入画框，百道同心沟槽围住贴标；贴标和盘面的细碎高光每分钟转过 45 圈。',kind:'code',tag:'SVG'},
    {id:'lettering',title:'L2 · 铅字与厂牌',desc:'宽黑体片名、物种学名、厂牌、唱片编号和版框共同定位封面。套印经过的标题变为浅色反印。',kind:'code',tag:'SVG + 字体'},
    {id:'paper',title:'L1 · 封套纸与底纹',desc:'本白色纸边托住内页和细浪线，纸粒以正片叠底铺过整张封套。',kind:'bitmap',tag:'纸纹 + SVG'},
  ];
  const visible=Object.fromEntries(layers.map(layer=>[layer.id,true]));
  visible.checker=false;
  visible.showMesh=false;
  const layerNodes=document.querySelectorAll('[data-layer]');
  let notifyTick;
  const at=search.has('t')?Number(search.get('t')):0;
  let seconds=Number.isFinite(at)?((at%duration)+duration)%duration:0;
  let running=!search.has('t')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let clock=performance.now()-seconds*1000,frame=0,figures;
  function render(t){
    const drop=ease(1.8,3.2,t)*(1-ease(9.35,10.3,t));
    const tracking=limit((t-3.2)/6.15)*(1-ease(10.25,11.5,t));
    const song=ease(3.2,4.65,t)*(1-ease(9.35,10.65,t));
    const level=TAPE_RMS[Math.round(tracking*(TAPE_RMS.length-1))]/255;
    const state={t,phase:t*tau/duration,song,level,swim:ease(3.2,10.20,t),
      handX:-20*tracking,handY:-31*(1-drop),
      whale:ease(3.2,4.78,t)*(1-ease(9.24,10.55,t)),
      inkStart:visible.overprint ? ease(9.35,10.82,t) : 0,inkEnd:visible.overprint ? ease(3.2,4.72,t) : 0};
    q('wipe').setAttribute('d',sector(state.inkStart,state.inkEnd));
    q('turn').setAttribute('transform','rotate('+(t*270)+')');
    q('wake-lines').setAttribute('transform','translate(0 '+(-song*(4+level*9)) +')');
    q('trackhead').setAttribute('transform','translate('+(tracking*537)+' 0)');
    q('cue-state').textContent=t>=3.2&&t<9.35?'IN PLAY':t>=9.35&&t<10.8?'LIFT':'CUE';
    q('cue-lamp').setAttribute('opacity',.32+.68*song);
    needle(state);
    figures.draw(state,visible);
  }
  function redraw(){
    document.documentElement.classList.toggle('atlas-no-stock',!visible.paper);
    for(const node of layerNodes) node.style.display=visible[node.dataset.layer]?'':'none';
    render(seconds);
  }
  function setTime(value){
    seconds=Math.max(0,Math.min(duration,value));
    clock=performance.now()-seconds*1000;
    render(seconds);
    notifyTick?.(seconds);
  }
  function tick(now){
    seconds=((now-clock)/1000)%duration;
    render(seconds);
    notifyTick?.(seconds);
    if(running)frame=requestAnimationFrame(tick);
  }
  function syncPlayButton(){
    const play=q('play');
    play.querySelector('span').textContent=running?'Pause':'Play';
    play.setAttribute('aria-label',running?'Pause animation':'Play animation');
    q('transport-icon').setAttribute('d',running?'M7 4v12m6-12v12':'M6 4l10 6-10 6z');
  }
  function setPlaying(value){
    if(running===Boolean(value))return;
    running=Boolean(value);
    if(running){
      clock=performance.now()-seconds*1000;
      frame=requestAnimationFrame(tick);
    }else cancelAnimationFrame(frame);
    syncPlayButton();
  }
  async function start(){
    const canvas=q('figures');
    const results=await Promise.all([createFigures(canvas),AtlasMaterialLoading.track(document.fonts.ready)]);
    figures=results[0];
    const resize=()=>{
      const box=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,2.5);
      canvas.width=Math.max(1,Math.round(box.width*dpr));
      canvas.height=Math.max(1,Math.round(box.height*dpr));
      render(seconds);
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); syncPlayButton();document.documentElement.dataset.ready='yes';
    q('play').addEventListener('click',()=>setPlaying(!running));
    clock=performance.now()-seconds*1000;
    if(running)frame=requestAnimationFrame(tick);
    notifyTick=window.installStudyInspector({
      layers,meshLayers:figures.hasMesh ? ['engineer'] : [],
      assetNote:'监听员和座头鲸使用两张透明版画，均可叠加实际变形网格。仅人物模式保留监听员。座头鲸在落针后显影，6.6 秒可见完整鲸身。',
      duration,aspect:'36 / 25',state:visible,redraw,setTime,setPlaying,getTime:()=>seconds,isPlaying:()=>running,
    });
  }
  AtlasMaterialLoading.run(start());
})();
