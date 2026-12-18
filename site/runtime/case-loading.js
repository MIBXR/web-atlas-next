/* The same readiness gate is used by an embedded case and its standalone URL. */
(()=>{
 'use strict';
 const id=location.pathname.match(/\/demos\/cases\/([^/]+)/)?.[1];
 const cases={
  'apple-product':{roots:'header,#hero',videos:'#hero-video'},
  'arknights-world':{roots:'header,#entry-loader,#index',native:'#entry-loader',videos:'#home-video',images:['assets/background.jpg','assets/bg2.png','assets/common_mask.png'],sections:{'#operator':['assets/kaltsit.png','assets/kaltsit-e2.png','assets/amiya.png','assets/amiya-e2.png','assets/chen.png','assets/chen-e2.png'],'#world':['assets/particle.png','assets/originiums.png','assets/originium_arts.png','assets/reunion.png','assets/infected.png','assets/nomadic_city.png','assets/rhodes_island.png']},files:{'#world':['assets/world-models.json']}},
  'blue-archive':{roots:'header,#home',videos:'#background-video',images:['assets/bg_cover.9bd1cfea.png']},
  'chatgpt-platform':{roots:'header,.hero,#showcase',images:['assets/chat.webp','assets/overview-chat-scribble.webp','assets/overview-chat-flower.webp','assets/overview-chat-tomato.webp','assets/merge-chat-shape.svg','assets/star-large-light.svg','assets/star-small-light.svg','assets/star-large-dark.svg','assets/star-small-dark.svg'],sections:{'#showcase':['assets/work.webp','assets/code.webp','assets/merge-work-deck.webp','assets/merge-work-preso.webp','assets/merge-work-shape-transparent.svg','assets/merge-code-ascii.webp','assets/merge-code-picker-light-1.webp','assets/code-light.svg','assets/globe-light.svg']}},
  'claude-platform':{roots:'header,.hero',videos:'.hero video'},
  'design-sight':{roots:'header,.poster',native:'#entry-loader'},
  'fuji-rock':{roots:'header,.photo-hero',native:'#loader'},
  'genshin-world':{roots:'header,#home',videos:'#keyart-video',images:['assets/page-background.webp']},
  'google-material':{roots:'header,.site-header,.hero,.rail,nav',videos:'#hero-video'},
  'linear-workflow':{roots:'header,.hero'},
  'met-museum':{roots:'header,#visit'},
  'monument-valley-game':{roots:'header,#home',native:'#loading-screen',videos:'#hero-video'},
  'mori-art-museum':{roots:'header,.exhibition-hero'},
  'notion-editorial':{roots:'header,.hero',videos:'#hero-video'},
  'persona-kinetic':{roots:'header,.hero',images:['assets/dot.png','assets/star1.png','assets/star2.png','assets/star3.png','assets/star4.png','assets/star5.png','assets/star6.png']},
  'philharmonie-music':{roots:'header,.hero'},
  'qoder-platform':{roots:'header,.hero',sections:{'.platforms':['assets/desktop.svg','assets/mobile.png','assets/ide.svg','assets/jetbrains.svg','assets/cli.svg']}},
  'rijksmuseum-art':{roots:'header,.hero'},
  'stripe-platform':{roots:'header,.hero,.single-wave',images:['assets/wave.webp'],sections:{'.enterprise':['assets/enterprise-hertz.webp','assets/enterprise-urbn.webp','assets/enterprise-instacart.webp','assets/enterprise-lemonde.webp']}},
  'uma-musume':{roots:'header,#home',images:['assets/header-blue.jpg']},
  'zelda-world':{roots:'header,#entry-gate,#world-1,.chapters',native:'#entry-gate',videos:'#world-1 video',images:['assets/bg_loading.webp','assets/mask_loading.webp','assets/frame_thumbnail.webp','assets/logo.webp']}
 };
 const {native: nativeSelector, entry} = document.currentScript.dataset;
 let config=entry && nativeSelector ? {native:nativeSelector,entry} : cases[id];
 if(!config)return;
 if(id==='chatgpt-platform'&&innerWidth>=768&&matchMedia('(prefers-color-scheme: dark)').matches){config.images.push('assets/chat-dark.webp');config.sections['#showcase'].push('assets/work-dark.webp','assets/code-dark.webp');}
 // A first hover can immediately enter Work or Codex; decode every mode before that opening.
 if(id==='chatgpt-platform')config.images=[...new Set([...config.images,...config.sections['#showcase']])];
 if(id==='blue-archive'&&location.pathname.endsWith('/character.html'))config={roots:'header,#characters',images:['assets/shiroko.png','assets/school-abydos-card.png','assets/character-background.png','assets/character-background-mobile.png','assets/student-card.png'],sections:{'#characters':['assets/hoshino.png','assets/serika.png','assets/nonomi.png']}};

 const startedAt=performance.now(),html=document.documentElement,cache=new Map();
 const isHosted=Boolean(window.frameElement?.hasAttribute('data-atlas-host'));
 const hostManaged=isHosted&&!config.native;
 if(config.native)html.dataset.atlasLoadUi='native';
 else if(hostManaged)html.dataset.atlasLoadUi='host';
 html.dataset.caseLoading=config.entry?'loading':'pending';html.dataset.caseId=id;
 const runtime=import(new URL('embed-loading.js',document.currentScript.src));
 let resolveReady;const ready=new Promise(resolve=>resolveReady=resolve);
 const api=window.CaseLoading={id,startedAt,ready,prepare,config,state:'pending',completed:0,total:0,failures:[]};
 const assetRuntime=()=>window.AtlasAssets||window.AssetRuntime||window.CaseAssets;
 const resolve=url=>assetRuntime()?.resolve?.(url)||url;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||new URLSearchParams(location.search).get('motion')==='reduce';
 const autoplay=[],sectionFailures=new WeakMap(),lifetime=new AbortController();
 let panel,label,count,bar,retry,proceed,native,activeAttempt,started=false,hint,hintTimer,panelTimer,loading;
 const live=context=>context===activeAttempt&&!context.signal.aborted;
 function fetchAsset(url,options){return assetRuntime()?.fetch?.(url,options)||fetch(resolve(url),options);}
 async function readAsset(url,signal,bypass,read){
  return loading.withDeadline(signal,60000,async deadline=>{
   const response=await fetchAsset(url,{signal:deadline,cache:bypass?'reload':'default'});
   if(!response.ok)throw new Error('资源未能载入');
   return read(response);
  });
 }
 function decodeImage(url,signal){
  return new Promise((resolve,reject)=>{
   if(signal.aborted)return reject(signal.reason);
   const img=new Image;
   const abort=()=>{img.removeAttribute('src');reject(signal.reason);};
   signal.addEventListener('abort',abort,{once:true});
   img.src=url;
   img.decode().then(resolve,cause=>reject(Object.assign(new Error('图片未能载入',{cause}),{reason:'decode'})))
     .finally(()=>signal.removeEventListener('abort',abort));
  });
 }
 async function image(url,signal,bypass){
  const failedUrls=new Set();
  const load=actual=>loading.withDeadline(signal,60000,async deadline=>{
   let blobUrl;
   try{
    if(bypass){
     const response=await fetch(actual,{signal:deadline,cache:'reload'});
     if(!response.ok)throw new Error('图片未能载入');
     blobUrl=URL.createObjectURL(await response.blob());
    }
    await decodeImage(blobUrl||actual,deadline);
   }catch(error){
    if(error.reason==='decode')failedUrls.add(new URL(actual,location.href).href);
    throw error;
   }finally{
    if(blobUrl)URL.revokeObjectURL(blobUrl);
   }
  });
  try{
   const assets=assetRuntime();
   if(assets?.load)await assets.load(url,load,location.href,signal);
   else await load(resolve(url));
  }catch(error){
   if(failedUrls.size&&error.name!=='AbortError')throw Object.assign(new Error('图片未能载入',{cause:error}),{reason:'decode',urls:[...failedUrls]});
   throw error;
  }
 }
 function firstFrame(video,signal,refresh,idleTimeoutMs=0){
  if(video.error||video.networkState===HTMLMediaElement.NETWORK_NO_SOURCE||refresh)loading.retryVideo(video);
  video.preload='auto';
  if(video.networkState===HTMLMediaElement.NETWORK_EMPTY&&!assetRuntime()?.state?.(video)?.switching)video.load();
  let taskController,timer,abort;
  if(idleTimeoutMs>0){
   taskController=new AbortController();
   const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>taskController.abort(new DOMException('视频首帧等待超时','TimeoutError')),idleTimeoutMs);};
   abort=()=>{clearTimeout(timer);taskController.abort(signal.reason);};
   if(signal.aborted)abort();
   else{
    signal.addEventListener('abort',abort,{once:true});
    for(const event of ['progress','loadedmetadata','loadeddata','canplay','seeked'])video.addEventListener(event,reset,{signal:taskController.signal});
    reset();
   }
  }
  const cleanup=()=>{if(!taskController)return;clearTimeout(timer);signal.removeEventListener('abort',abort);taskController.abort();};
  return new Promise((ready,fail)=>{
   const frame=loading.awaitMediaFirstFrame(video,{
    autoplay:autoplay.includes(video)&&!reduced(),
    signal:taskController?taskController.signal:signal,
    hasSurface:()=>video.controls||Boolean(config.native),
    onSurface:()=>queueMicrotask(()=>ready({presented})),
   });
   const presented=frame.then(()=>{cleanup();ready();return true;},error=>{cleanup();fail(error);return false;});
  });
 }
 function visible(el){const style=getComputedStyle(el);return style.display!=='none'&&el.getClientRects().length>0;}
 function urls(value){return [...String(value).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map(m=>m[1]);}
 function collect(scope,{fonts=false,video=true,includeHidden=false,videoTimeoutMs=0}={}){
  const jobs=[];const add=(key,run,timeout=false)=>{if(!jobs.some(x=>x.key===key))jobs.push({key,run,timeout});};
  const nodes=[scope,...scope.querySelectorAll('*')];
  for(const node of nodes){
   if(node instanceof HTMLImageElement){if(!includeHidden&&!visible(node))continue;node.loading='eager';node.fetchPriority=fonts?'high':'low';const src=node.currentSrc||node.src;if(src)add('image:'+src,(signal,bypass)=>image(src,signal,bypass));}
   if(node instanceof HTMLVideoElement){
    if((includeHidden||visible(node))&&node.poster)add('image:'+node.poster,(signal,bypass)=>image(node.poster,signal,bypass));
    if(video&&(includeHidden||visible(node))&&(node.currentSrc||node.src||node.querySelector('source[src]')))add('video:'+(node.id||node.currentSrc||node.src),(signal,_,refresh)=>firstFrame(node,signal,refresh,videoTimeoutMs),videoTimeoutMs>0);
   }
   if(!includeHidden&&!visible(node))continue;
   for(const pseudo of [null,'::before','::after']){const style=getComputedStyle(node,pseudo);for(const field of ['backgroundImage','maskImage','webkitMaskImage'])for(const src of urls(style[field]))if(!src.startsWith('data:'))add('image:'+src,(signal,bypass)=>image(src,signal,bypass));}
  }
  if(fonts&&document.fonts){const samples=[scope,...scope.querySelectorAll('h1,h2,button,nav,.verb,.section-indicator,.icon,[class*="logo"]')].filter(el=>includeHidden||visible(el)).slice(0,64);for(const el of samples){const s=getComputedStyle(el),font=s.fontStyle+' '+s.fontWeight+' '+s.fontSize+' '+s.fontFamily;add('font:'+font,()=>document.fonts.load(font,el.textContent?.trim().slice(0,64)||'Aa一'));}}
  return jobs;
 }
 function extraJobs(scope){
  const jobs=[];
  for(const [selector,assets] of Object.entries(config.sections||{}))if(scope.matches(selector)||scope.querySelector(selector))assets.forEach(url=>jobs.push({key:'image:'+url,run:(signal,bypass)=>image(url,signal,bypass)}));
  for(const [selector,assets] of Object.entries(config.files||{}))if(scope.matches(selector)||scope.querySelector(selector))assets.forEach(url=>jobs.push({key:'file:'+url,run:(signal,bypass)=>readAsset(url,signal,bypass,r=>r.arrayBuffer())}));
  return jobs;
 }
 function uniqueJobs(jobs){return [...new Map(jobs.map(job=>[job.key,job])).values()];}
 async function evictFailures(failures){
  const urls=[...new Set(failures.flatMap(item=>item.error?.urls||[]))];
  if(urls.length)await window.AtlasAssetCache?.evict?.(urls);
 }
 function runJobs(jobs,signal,onProgress,failures=[]){
  let done=0;
  const failed=new Map(failures.map(item=>[item.key,item]));
  const total=jobs.length;
  onProgress?.(0,total);
  return jobs.map(async ({key,run,timeout=false})=>{
   let entry=cache.get(key);
   const refresh=failed.has(key);
   if(refresh||!entry||(!entry.ready&&(entry.signal.aborted||(timeout&&!entry.timeout)))){
    const bypass=failed.get(key)?.error?.reason==='decode';
    entry={signal,timeout,promise:Promise.resolve().then(()=>{
     if(signal.aborted)throw signal.reason;
     return run(signal,bypass,refresh);
    })};
    cache.set(key,entry);
   }
   try{
    const value=await entry.promise;
    if(!entry.signal.aborted&&!value?.presented)entry.ready=true;
    return {key,ok:true,value};
   }catch(error){
    if(cache.get(key)===entry)cache.delete(key);
    return {key,ok:false,error};
   }finally{
    if(!signal.aborted)onProgress?.(++done,total);
   }
  });
 }
 function rememberReady(results){
  const urls=results.filter(item=>item.ok&&item.key.startsWith('image:')).map(item=>resolve(item.key.slice(6)));
  if(assetRuntime()?.mode==='github')for(const path of Object.keys(window.AtlasAssetSources?.assets||{}))if(path.startsWith('demos/cases/'+id+'/')&&/\.(woff2?|ttf|otf)$/i.test(path))urls.push(window.AtlasAssetSources.baseUrl+path.split('/').map(encodeURIComponent).join('/'));
  window.AtlasAssetCache?.remember?.([...new Set(urls)]);
 }
 function showHint(message,failed=false,again){if(!hint){hint=document.createElement('div');hint.className='case-load-hint';hint.setAttribute('role','status');document.body.append(hint);}clearTimeout(hintTimer);hint.hidden=false;hint.textContent=message;if(again){const b=document.createElement('button');b.textContent='重试';b.onclick=again;hint.append(b);}if(failed)hintTimer=setTimeout(()=>hint.hidden=true,8000);}
 async function prepare(scope,options={}){
  if(typeof scope==='string')scope=document.querySelector(scope);
  if(!scope)return [];
  loading??=await runtime;
  const signal=lifetime.signal;
  const failures=options.retry?sectionFailures.get(scope)||[]:[];
  if(options.retry)await evictFailures(failures);
  if(signal.aborted)return [];
  assetRuntime()?.prepare?.(scope);
  const jobs=uniqueJobs([...collect(scope,{video:options.video!==false,includeHidden:true,videoTimeoutMs:options.videoTimeoutMs??15000}),...extraJobs(scope)]);
  const timer=setTimeout(()=>{if(options.hint&&!signal.aborted)showHint('正在载入下一章节的素材…');},250);
  const result=await Promise.all(runJobs(jobs,signal,null,failures));
  clearTimeout(timer);
  if(signal.aborted)return [];
  if(options.retry)assetRuntime()?.retry?.(scope);
  rememberReady(result);
  const failed=result.filter(r=>!r.ok);
  sectionFailures.set(scope,failed);
  if(options.hint){if(failed.length)showHint('部分素材未载入，可继续浏览或重试。',true,()=>prepare(scope,{...options,retry:true}));else if(hint)hint.hidden=true;}
  scope.dataset.assetsReady=failed.length?'partial':'ready';
  return result;
 }
 function makePanel(){native=config.native&&document.querySelector(config.native);if(native)native.hidden=false;panel=document.createElement('div');panel.id='case-resource-loader';panel.hidden=true;if(native)panel.className='case-load-native';panel.setAttribute('role','status');panel.setAttribute('aria-live','polite');panel.innerHTML='<div class="case-load-panel"><p class="case-load-label"></p><div class="case-load-track" aria-hidden="true"><i></i></div><p class="case-load-count"></p><div class="case-load-actions"><button class="case-load-retry" hidden>重试</button><button class="case-load-continue">继续浏览</button></div></div>';document.body.append(panel);label=panel.querySelector('.case-load-label');count=panel.querySelector('.case-load-count');bar=panel.querySelector('i');retry=panel.querySelector('.case-load-retry');proceed=panel.querySelector('.case-load-continue');retry.onclick=()=>activeAttempt?.scriptError?location.reload():attempt({refresh:true});proceed.onclick=()=>continueBrowsing(activeAttempt);if(native?.id==='entry-gate')native.inert=true;
  const bodyStyle=getComputedStyle(document.body),rootStyle=getComputedStyle(html),solid=color=>color&&color!=='transparent'&&color!=='rgba(0, 0, 0, 0)';const palette={'persona-kinetic':['#d40012','#fff'],'genshin-world':['#142e45','#fff'],'blue-archive':['#e4f5ff','#17324f']};const colors=palette[id]||[solid(bodyStyle.backgroundColor)?bodyStyle.backgroundColor:solid(rootStyle.backgroundColor)?rootStyle.backgroundColor:'#f6f6f5',bodyStyle.color||'#242424'];html.style.setProperty('--case-loading-background',colors[0]);html.style.setProperty('--case-loading-color',colors[1]);
 }
 function report(context,phase,message='正在准备页面',detail=api.total?api.completed+' / '+api.total+' 项关键素材':''){
  if(!live(context)||context.phase==='failed')return;
  context.phase=phase;
  const {completed,total}=api,progress=total?completed/total:null;
  const settled=phase==='ready'||phase==='degraded';
  const canContinue=!settled&&!context.scriptFailed&&!context.starting;
  if(hostManaged){
   const state={
    mode:'host',phase,label:message,completed,total,progress,detail,canContinue,attempt:context.id,
    bypassCache:api.failures.some(item=>item.error?.reason==='decode'),
    onContinue:options=>continueBrowsing(context,options),
    onRetry:context.scriptError?undefined:options=>attempt({...options,refresh:true}),
   };
   loading.publishLoadState(state);
   return;
  }
  label.textContent=message;count.textContent=detail;
  bar.parentElement.classList.toggle('case-load-track--indeterminate',progress===null);
  bar.style.width=progress===null?'':progress*100+'%';
  panel.dataset.completed=completed;panel.dataset.total=total;
  retry.hidden=phase!=='failed'&&phase!=='stalled'&&(!native||panel.hidden);
  proceed.hidden=!canContinue;
  if(phase==='failed'||phase==='stalled'){clearTimeout(panelTimer);panel.hidden=false;}
  if(settled)panel.hidden=true;
 }
 function progress(context,done,total){
  if(!live(context)||started||context.phase==='failed')return;
  if(done>api.completed||total!==api.total)context.activity.progress();
  api.completed=done;api.total=total;
  if(id==='arknights-world'){
   const percentage=Math.floor(total?done/total*100:100);
   document.querySelector('#loading-percent').textContent=percentage;
   document.querySelector('#loading-bar').style.width=percentage+'%';
  }
  report(context,context.starting?'loading':'pending');
 }
 function failure(context,phase='failed'){
  if(!live(context))return;
  context.activity.stop();
  api.state=phase;
  if(panel)panel.dataset.failed=String(api.failures.length);
  report(context,phase,context.scriptFailed?'交互脚本尚未就绪':'部分素材未能载入',context.scriptFailed?'请重试或刷新页面':api.failures.length+' 项未就绪，可重试或继续浏览');
 }
 async function executeScripts(context,scripts){
  const bodies=new Map(scripts.map(result=>[result.key.slice(7),result.value]));
  for(const marker of document.querySelectorAll('script[type="application/x-case-script"]')){
   if(!live(context))return;
   const source=marker.dataset.src||marker.getAttribute('src');
   const script=document.createElement('script');
   script.textContent=(source?bodies.get(source):marker.textContent)+'\n//# sourceURL='+new URL(source||('case-inline-'+id),location.href).href;
   if(marker.dataset.scriptType==='module'){
    if(source){
     await import(new URL(source,location.href).href);
    }else{
     const blobUrl=URL.createObjectURL(new Blob([script.textContent],{type:'text/javascript'}));
     script.type='module';
     script.textContent='';
     script.src=blobUrl;
     try{
      await new Promise((resolve,reject)=>{
       const {signal}=context;
       const events=new AbortController();
       const finish=(error)=>{
        events.abort();
        signal.removeEventListener('abort',abort);
        if(error)reject(error);else resolve();
       };
       const abort=()=>{script.remove();finish(signal.reason);};
       const error=event=>finish(event.error||new Error('交互脚本未能载入'));
       script.addEventListener('load',()=>finish(),{once:true,signal:events.signal});
       script.addEventListener('error',error,{once:true,signal:events.signal});
       window.addEventListener('error',error,{once:true,signal:events.signal});
       signal.addEventListener('abort',abort,{once:true});
       document.body.append(script);
      });
     }finally{
      URL.revokeObjectURL(blobUrl);
     }
    }
   }else{
    let error;
    const onError=event=>{error=event.error||new Error('交互脚本未能载入');};
    window.addEventListener('error',onError);
    try{document.body.append(script);}finally{window.removeEventListener('error',onError);}
    if(error)throw error;
   }
   if(live(context))marker.dataset.executed='true';
  }
 }
 function createAttempt(id,onSlow){
  activeAttempt?.controller.abort();
  activeAttempt?.activity.stop();
  const controller=new AbortController();
  const context={id,controller,signal:controller.signal,phase:'pending'};
  context.activity=loading.watchLoadActivity(phase=>{
   if(phase==='stalled')report(context,phase,'页面加载超时','暂未收到新进展，可继续等待或重试。');
   else if(onSlow&&phase==='slow'){
    onSlow();
    report(context,phase,'页面仍在加载','可继续等待或重试。');
    panel.hidden=retry.hidden=false;
   }
   else if(hostManaged)report(context,phase);
  });
  activeAttempt=context;
  context.activity.reset();
  return context;
 }
 function continueBrowsing(context,options){
  if(!live(context)||started||context.starting||context.scriptFailed||!context.scripts)return;
  if(context.phase==='failed'){
   const {scripts}=context;
   context=createAttempt(options?.attempt??context.id+1);
   context.scripts=scripts;
  }
  void start(context,true);
 }
 async function start(context,continued=false){
  if(!live(context)||started||context.starting)return;
  context.starting=true;
  report(context,'loading');
  const scripts=await context.scripts;
  if(!live(context))return;
  context.starting=false;
  if(scripts.some(item=>!item.ok)){
   context.scriptFailed=true;
   api.failures=scripts.filter(item=>!item.ok);
   failure(context,scripts.some(item=>item.error?.name!=='TimeoutError')?'failed':'stalled');
   return;
  }
  context.starting=true;
  try{
   await executeScripts(context,scripts);
  }catch(error){
   if(!live(context))return;
   context.scriptFailed=context.scriptError=true;
   api.failures=[{key:'script:',ok:false,error}];
   failure(context);
   return;
  }
  if(!live(context))return;
  started=true;
  context.activity.stop();
  clearTimeout(panelTimer);
  api.state=continued?'continued':'ready';
  api.readyAt=performance.now();
  html.dataset.caseLoading='ready';
  if(native?.id==='entry-gate')native.inert=false;
  resolveReady({continued,failures:api.failures});
  for(const video of autoplay)if(id!=='arknights-world'&&!reduced()&&visible(video)){video.setAttribute('autoplay','');video.play().catch(()=>{});}
  document.dispatchEvent(new CustomEvent('case:ready',{detail:{id,continued}}));
  observeSections();
  report(context,context.allReady?'ready':'degraded');
 }
 async function attempt({refresh=false,attempt:nextAttempt,bypassCache}={}){
  if(started||activeAttempt?.scriptError||lifetime.signal.aborted)return;
  const previous=activeAttempt;
  const failures=refresh?api.failures:[];
  const context=createAttempt(nextAttempt??(previous?.id??0)+1);
  const {signal}=context;
  api.state='pending';api.completed=0;api.total=0;api.failures=[];
  if(panel)delete panel.dataset.failed;
  report(context,'pending');
  clearTimeout(panelTimer);
  if(panel?.hidden)panelTimer=setTimeout(()=>{panel.hidden=false;if(native)retry.hidden=false;},native?8000:150);
  if(refresh){
   if(bypassCache!==false)await evictFailures(failures);
   if(!live(context))return;
  }
  assetRuntime()?.prepare?.(document);
  if(!live(context))return;
  const roots=[...document.querySelectorAll(config.roots)],hash=document.querySelector(location.hash&&/^#[\w-]+$/.test(location.hash)?location.hash:'__no_target__');if(hash&&hash.matches('section,.world'))roots.push(hash);
  const jobs=roots.flatMap(root=>collect(root,{fonts:true,video:false,includeHidden:root===hash||id==='arknights-world'&&root.id==='index'||id==='zelda-world'&&root.matches('.world')}));
  if(hash)jobs.push(...extraJobs(hash));
  (config.images||[]).forEach(url=>jobs.push({key:'image:'+url,run:(signal,bypass)=>image(url,signal,bypass)}));
  let selectors=config.videos;if(id==='notion-editorial'&&innerWidth<=700)selectors=null;if(id==='arknights-world'&&hash&&hash.id!=='index')selectors='#'+hash.id+' video';if(id==='zelda-world'&&hash?.matches('.world'))selectors='#'+hash.id+' video';
  if(selectors)document.querySelectorAll(selectors).forEach(video=>{if(visible(video)||['arknights-world','zelda-world'].includes(id))jobs.push({key:'video:'+(video.id||video.currentSrc||video.src),run:(signal,_,refresh)=>firstFrame(video,signal,refresh)});});
  for(const marker of document.querySelectorAll('script[type="application/x-case-script"]')){
   const source=marker.dataset.src||marker.getAttribute('src');
   if(source)jobs.push({key:'script:'+source,run:(signal,bypass)=>readAsset(source,signal,bypass,r=>r.text())});
  }
  const unique=uniqueJobs(jobs);
  const pending=runJobs(unique,signal,(done,total)=>progress(context,done,total),failures);
  context.scripts=Promise.all(pending.filter((_,i)=>unique[i].key.startsWith('script:')));
  const scripts=await context.scripts;
  if(!live(context))return;
  if(scripts.some(item=>!item.ok)){
   context.scriptFailed=true;
   api.failures=scripts.filter(item=>!item.ok);
   failure(context,scripts.some(item=>item.error?.name!=='TimeoutError')?'failed':'stalled');
   return;
  }
  const result=await Promise.all(pending);
  if(!live(context)||context.phase==='failed')return;
  if(refresh)assetRuntime()?.retry?.(document);
  rememberReady(result);
  api.failures=result.filter(item=>!item.ok);
  const surfaces=result.flatMap(item=>item.value?.presented?[item.value.presented]:[]);
  context.allReady=!api.failures.length&&!surfaces.length;
  if(started){
   if(context.allReady)report(context,'ready');
  }else if(!api.failures.length){
   void start(context);
  }else if(!context.starting){
   failure(context,api.failures.some(item=>item.error?.name!=='TimeoutError')?'failed':'stalled');
  }
  if(!api.failures.length&&surfaces.length&&(await Promise.all(surfaces)).every(Boolean)&&live(context)){
   context.allReady=true;
   if(started)report(context,'ready');
  }
 }
 function observeSections(){
  const sections=['arknights-world','zelda-world'].includes(id)?[]:[...document.querySelectorAll('main section')];
  const {signal}=lifetime;
  if(sections.length){
   const observer=new IntersectionObserver(rows=>{for(const row of rows)if(row.isIntersecting){prepare(row.target);observer.unobserve(row.target);}},{rootMargin:'700px 0px'});
   sections.forEach(section=>observer.observe(section));
   signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  }
  const preload=event=>{const link=event.target.closest('a[href^="#"]');if(link&&/^#[\w-]+$/.test(link.hash))prepare(link.hash);};
  document.addEventListener('pointerover',preload,{passive:true,signal});
  document.addEventListener('focusin',preload,{signal});
 }
 async function startNative(){
  let onSlow;
  const slow=new Promise(resolve=>{onSlow=resolve;});
  const context=createAttempt(1,onSlow);
  context.starting=true;
  retry.onclick=()=>location.reload();
  const advance=()=>{
   if(!live(context)||started||context.phase==='failed')return;
   panel.hidden=true;
   context.activity.progress();
  };
  try{
   const module=await import(new URL(config.entry,document.baseURI).href);
   if(!live(context))return;
   advance();
   const state=await module.start({advance,slow});
   if(!live(context))return;
   started=true;
   context.activity.stop();
   api.readyAt=performance.now();
   html.dataset.caseLoading=api.state=state==='degraded'?'degraded':'ready';
   report(context,api.state);
   resolveReady({continued:false,failures:api.failures});
   document.dispatchEvent(new CustomEvent('case:ready',{detail:{id,continued:false}}));
  }catch(error){
   if(!live(context))return;
   console.error(error);
   context.activity.stop();
   html.dataset.caseLoading=api.state='failed';
   report(context,'failed','页面未能加载','请重试或刷新页面');
  }
 }
 async function boot(){
  if(id==='google-material'){let theme;try{theme=localStorage.getItem('material-study-theme');}catch{}html.dataset.theme=theme==='dark'||theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}
  document.querySelectorAll('video').forEach(video=>{if(video.hasAttribute('autoplay'))autoplay.push(video);video.pause();video.removeAttribute('autoplay');if(video.readyState>=1&&video.currentTime>0)try{video.currentTime=0;}catch{}});
  if(!hostManaged)makePanel();
  try{loading=await runtime;}
  catch{
   api.state='failed';
   if(hostManaged){html.dataset.atlasLoadUi='failed';return;}
   label.textContent='交互脚本尚未就绪';count.textContent='请重试或刷新页面';
   panel.hidden=retry.hidden=false;proceed.hidden=true;retry.onclick=()=>location.reload();
   return;
  }
  if(config.entry)return startNative();
  attempt({attempt:Number(window.frameElement?.getAttribute('data-atlas-attempt'))||1});
 }
 window.addEventListener('pagehide',event=>{
  if(event.persisted)return;
  lifetime.abort();
  activeAttempt?.controller.abort();
  activeAttempt?.activity.stop();
  clearTimeout(panelTimer);
  clearTimeout(hintTimer);
 });
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
