const samples = [...document.querySelectorAll('.sample')];
const links = [...document.querySelectorAll('nav a[href*="demo="]')];
let active = samples[0]?.id || 'card';
let demoConn = null;

function selectDemo(id) {
  const target = samples.find(sample => sample.id === id) || samples[0];
  if (!target) return false;
  active = target.id;
  samples.forEach(sample => { sample.hidden = sample !== target; });
  links.forEach(link => {
    const linkDemo = new URL(link.href, location.href).searchParams.get('demo');
    link.setAttribute('aria-current', linkDemo === active ? 'page' : 'false');
  });
  demoConn?.report(active);
  return true;
}

links.forEach(link => link.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const id = new URL(link.href, location.href).searchParams.get('demo');
  if (!samples.some(sample => sample.id === id)) return;
  event.preventDefault();
  selectDemo(id);
}));

selectDemo(new URLSearchParams(location.search).get('demo') || active);
demoConn = window.AtlasEmbedDemo?.connect({
  read: () => ({ id: active, href: `index.html?demo=${encodeURIComponent(active)}` }),
  select(target) {
    const req = target.query?.demo ?? target.id;
    if (!samples.some(sample => sample.id === req)) return false;
    return selectDemo(req);
  },
}) ?? null;
window.AtlasMaterialLoading.run();
