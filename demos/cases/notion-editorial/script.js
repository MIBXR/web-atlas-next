const reduced = matchMedia('(prefers-reduced-motion: reduce)');
{
  const mobile = matchMedia('(max-width:700px)');
  const film = document.getElementById('hero-film');
  const video = (film?.content || document).querySelector('#hero-video');
  const toggle = document.getElementById('video-toggle');
  let resume = !reduced.matches && new URLSearchParams(location.search).get('motion') !== 'reduce';
  let failed = false;

  function sync() {
    const paused = video.paused;
    const retry = failed || video.error || video.networkState === video.NETWORK_NO_SOURCE;
    toggle.textContent = retry ? '↻︎' : paused ? '▶︎' : 'Ⅱ';
    toggle.setAttribute('aria-label', retry ? 'Retry product video' : paused ? 'Play product video' : 'Pause product video');
    toggle.setAttribute('aria-pressed', String(paused));
  }

  function play() {
    if (failed || video.error || video.networkState === video.NETWORK_NO_SOURCE) {
      failed = false;
      video.load();
    }
    video.play().catch(error => {
      if (!video.paused) return;
      failed = error.name !== 'AbortError' && error.name !== 'NotAllowedError';
      sync();
    });
  }

  async function resizeFilm() {
    if (mobile.matches) {
      video.autoplay = false;
      video.pause();
      return;
    }
    if (film?.isConnected) {
      video.autoplay = false;
      film.replaceWith(film.content);
      toggle.disabled = true;
      const jobs = await window.CaseLoading.prepare(video);
      const ready = await Promise.all(jobs.map(job => job.value?.presented ?? job.ok));
      toggle.disabled = false;
      if (!ready.length) return;
      failed = ready.includes(false);
      sync();
    }
    if (!mobile.matches && resume && !toggle.disabled && !failed) play();
  }

  function respectMotion() {
    if (!reduced.matches) return;
    resume = false;
    video.autoplay = false;
    if (video.isConnected) video.pause();
    sync();
  }

  toggle.onclick = () => {
    resume = video.paused;
    if (resume) play();
    else video.pause();
    sync();
  };
  for (const event of ['play', 'pause', 'error']) video.addEventListener(event, sync);
  document.addEventListener('case:ready', sync, { once: true });
  reduced.addEventListener('change', respectMotion);
  mobile.addEventListener('change', resizeFilm);
  respectMotion();
  if (film && !mobile.matches) resizeFilm();
}

const verb=document.querySelector('.verb'),verbLabel=verb.querySelector('.verb-label'),verbMeasure=verbLabel.querySelector('b');const actions=[['Think','#e6f3ff','#0983ed'],['Ship','#e7f3e9','#379563'],['Create','#fff0db','#ed8b29'],['Build','#fff8d9','#cfaf35'],['Jam','#f0eaff','#9565dc'],['Scale','#e2f5f2','#20a7a0']];let action=0,verbTimer;function measureVerb(){verbLabel.style.width=verbMeasure.scrollWidth+'px';}function nextVerb(){action=(action+1)%actions.length;verbMeasure.textContent=actions[action][0];verb.style.background=actions[action][1];verb.querySelector(':scope>span').style.color=actions[action][2];measureVerb();}function verbMotion(){clearInterval(verbTimer);if(!reduced.matches)verbTimer=setInterval(nextVerb,2500);}document.fonts.ready.then(measureVerb);addEventListener('resize',measureVerb);reduced.addEventListener('change',verbMotion);measureVerb();verbMotion();document.querySelector('#language').onclick=e=>{e.target.textContent=e.target.textContent.includes('简体')?'已切换：简体中文 ✓︎':'切换到简体中文 →';document.querySelector('.hero>p').textContent=e.target.textContent.includes('已切换')?'记录上下文、找到答案，让为团队打造的 AI 自动完成任务。':'Capture context, find answers, and automate tasks with AI built for your team.'};const account=document.querySelector('#account');document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{account.querySelector('h2').textContent=b.dataset.open;account.showModal()});document.querySelectorAll('dialog .close').forEach(b=>b.onclick=()=>b.closest('dialog').close());const feature=document.querySelector('#feature-dialog');document.querySelectorAll('[data-feature]').forEach(b=>b.onclick=()=>{let k=b.dataset.feature;feature.querySelector('h2').textContent={capture:'Capture knowledge',find:'Find an answer',automate:'Delegate a task'}[k];feature.querySelector('.demo-content').innerHTML={capture:'<b>Weekly notes</b><p>Keep decisions and next steps in one place.</p><label><input type="checkbox"> Add the project update</label><br><label><input type="checkbox"> Assign follow-up actions</label>',find:'<input type="text" value="What are the launch priorities?" aria-label="Example question"><button id="ask">Ask Notion AI →</button><div class="answer" hidden>Focus on launch readiness, customer feedback, and the release checklist.<br><small>Sources: Launch plan · Weekly notes</small></div>',automate:'<b>Task routing agent</b><p>Route new requests to the right project.</p><button id="agent">Run example →</button><p class="agent-status" aria-live="polite">Waiting for a request.</p>'}[k];if(k==='find')feature.querySelector('#ask').onclick=()=>feature.querySelector('.answer').hidden=false;if(k==='automate')feature.querySelector('#agent').onclick=e=>{feature.querySelector('.agent-status').textContent='✓︎ Request reviewed and assigned to the Launch project.';e.target.textContent='Completed ✓︎'};feature.showModal()});

document.querySelectorAll("[role=tablist]").forEach(list=>list.addEventListener("keydown",e=>{if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;const buttons=[...list.querySelectorAll("[role=tab]")];if(!buttons.length)return;e.preventDefault();let i=buttons.indexOf(document.activeElement);i=e.key==="Home"?0:e.key==="End"?buttons.length-1:(i+(e.key==="ArrowRight"?1:-1)+buttons.length)%buttons.length;buttons[i].focus();buttons[i].click()}));
