const video = document.querySelector('video');
const toggle = document.querySelector('#video-toggle');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let retry = false;
function syncVideoControl() {
  const failed = retry || video.error || video.networkState === video.NETWORK_NO_SOURCE;
  toggle.textContent = failed ? '↻︎' : video.paused ? '▶︎' : 'Ⅱ';
  toggle.setAttribute('aria-label', failed ? 'Retry product video' : video.paused ? 'Play video' : 'Pause video');
  toggle.setAttribute('aria-pressed', String(video.paused));
}
function respectMotion() {
  if (reduce.matches) {
    video.pause();
    video.removeAttribute('autoplay');
  }
  syncVideoControl();
}
toggle.onclick = () => {
  if (video.paused) {
    if (retry || video.error || video.networkState === video.NETWORK_NO_SOURCE) {
      retry = false;
      video.load();
    }
    video.play().catch(error => {
      if (!video.paused) return;
      retry = error.name !== 'AbortError' && error.name !== 'NotAllowedError';
      syncVideoControl();
    });
  } else video.pause();
  syncVideoControl();
};
for (const event of ['play', 'pause', 'ended', 'error']) video.addEventListener(event, syncVideoControl);
reduce.addEventListener('change', respectMotion);
respectMotion();

const dialog=document.querySelector('dialog');function modal(title){dialog.querySelector('h2').textContent=title;dialog.showModal()}document.querySelectorAll('[data-modal]').forEach(b=>b.onclick=()=>modal(b.dataset.modal));dialog.querySelector('.close').onclick=()=>dialog.close();document.querySelectorAll('[data-audience]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-audience]').forEach(x=>x.setAttribute('aria-selected',x===b));const team=b.dataset.audience==='team';document.querySelector('.plan-grid').hidden=team;document.querySelector('.team-grid').hidden=!team;document.querySelector('.billing').hidden=true});const menu=document.querySelector('.menu'),menus={Product:['Claude','Cowork','Claude Code','Claude Design'],Developers:['API platform','Documentation','Console'],Enterprise:['Overview','Security','Customer stories'],Resources:['Learn','Articles','Support']};document.querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>{const open=menu.hidden||menu.dataset.key!==b.dataset.menu;menu.hidden=!open;menu.dataset.key=b.dataset.menu;menu.innerHTML=menus[b.dataset.menu].map(x=>'<a href="#plans">'+x+' →</a>').join('');b.setAttribute('aria-expanded',open)});document.querySelector('.hamburger').onclick=e=>{menu.hidden=!menu.hidden;menu.innerHTML=Object.keys(menus).concat('Pricing','Login').map(x=>'<a href="#plans">'+x+'</a>').join('');e.currentTarget.setAttribute('aria-expanded',!menu.hidden)};

document.querySelectorAll("[role=tablist]").forEach(list=>list.addEventListener("keydown",e=>{if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;const buttons=[...list.querySelectorAll("[role=tab]")];if(!buttons.length)return;e.preventDefault();let i=buttons.indexOf(document.activeElement);i=e.key==="Home"?0:e.key==="End"?buttons.length-1:(i+(e.key==="ArrowRight"?1:-1)+buttons.length)%buttons.length;buttons[i].focus();buttons[i].click()}));
