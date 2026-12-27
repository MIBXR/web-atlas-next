import fs from 'node:fs';
import http from 'node:http';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright-core';
import {PNG} from 'pngjs';
import sirv from 'sirv';

const {values: {all, mobile, 'confirm-full': confirmFull}, positionals: ids} = parseArgs({
  options: {all: {type:'boolean'}, mobile: {type:'boolean'}, 'confirm-full': {type:'boolean'}},
  allowPositionals:true,
});
function requireScope() {
  console.error('请指定要验收的条目，例如 npm run check:site -- orchestrated');
  console.error('全库巡检会逐页加载资源，可能产生大量流量。仅在用户明确同意本次全检后使用 --confirm-full。');
  process.exit(2);
}
if (!ids.length && !confirmFull) requireScope();
if (ids.length && confirmFull) throw new Error('--confirm-full 仅用于全库巡检，请勿与条目 id 混用。');

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const targets = new Map();
const missing = new Set(ids);
let runnable = 0, selected = 0;
for (const kind of ['cases', 'materials']) {
  const entries = JSON.parse(fs.readFileSync(new URL('../data/' + kind + '.json', import.meta.url), 'utf8'));
  for (const entry of entries) {
    if (!entry.demo) continue;
    runnable++;
    if (ids.length && !ids.includes(entry.id)) continue;
    selected++;
    missing.delete(entry.id);
    targets.set('#/' + kind + '/' + entry.id, {embedded:true, heavy:entry.renderLoad?.heavy});
    if (all) {
      targets.set(entry.demo, {});
      for (const sample of entry.demos ?? []) targets.set(sample.entrypoint, {});
    }
  }
}
if (missing.size || !targets.size) throw new Error('没有对应的可运行演示 ' + [...missing].join(', '));
if (!confirmFull && selected === runnable) requireScope();
fs.accessSync(new URL('../dist/index.html', import.meta.url));

// Native loading screens can outlive the host's iframe load event.
function inspectStage({embedded, explain}) {
  const waiting = reason => explain ? reason : false;
  const iframe = embedded ? document.querySelector('iframe[data-atlas-host]') : null;
  const error = embedded && document.querySelector('.demo-load-notice [role="alert"]');
  if (error) return error.innerText || '演示加载失败';
  const doc = embedded ? iframe?.contentDocument : document;
  if (!doc?.body || doc.URL === 'about:blank') return waiting('演示未挂载');
  const win = doc.defaultView;
  const data = doc.documentElement.dataset;
  const states = [win.CaseLoading?.state, win.__atlasLoadState?.phase, data.atlasLoadUi, data.caseLoading];
  const failed = states.find(s => ['failed', 'stalled', 'continued'].includes(s));
  if (failed) return failed + ' ' + (doc.querySelector('#case-resource-loader')?.innerText ?? '');
  if (win.CaseLoading?.state === 'degraded') return '案例降级运行';
  if (iframe?.hasAttribute('data-loading') ||
      (win.CaseLoading && win.CaseLoading.state !== 'ready') ||
      (win.__atlasLoadState && win.__atlasLoadState.phase !== 'ready') ||
      (data.atlasLoadUi === 'host' && !win.__atlasLoadState) ||
      ['pending','loading','slow'].includes(data.atlasLoadUi)) {
    return waiting('加载状态 ' + (states.filter(Boolean).join(' / ') || doc.readyState));
  }
  if (!states.includes('ready') && doc.readyState !== 'complete') return waiting('文档仍在加载');
  const visible = el => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.right > 0 && r.top < win.innerHeight && r.left < win.innerWidth &&
      el.checkVisibility({opacityProperty:true, visibilityProperty:true});
  };
  if ([...doc.querySelectorAll('#case-resource-loader, .entry-loader, .study-loader')].some(visible)) return waiting('加载层仍可见');
  if (!doc.body.innerText.trim() && ![...doc.querySelectorAll('canvas,svg,img,video,iframe')].some(visible)) {
    return waiting('等待首屏内容');
  }
  for (const img of doc.images) {
    if (!(img.currentSrc || img.getAttribute('src')) || !visible(img)) continue;
    if (!img.complete) return waiting('等待图片 ' + img.src);
    if (!img.naturalWidth) return '图片解码失败 ' + img.src;
  }
  return 'ready';
}

async function verify(browser, url, {embedded = false, heavy}) {
  const page = await browser.newPage({
    viewport:mobile ? {width:390, height:844} : {width:1440, height:900},
    hasTouch:mobile, isMobile:mobile,
  });
  const issues = new Set();
  page.on('pageerror', error => issues.add(error.stack || error.message));
  page.on('console', message => {
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource:')) issues.add(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) issues.add(response.status() + ' ' + response.url());
  });
  page.on('requestfailed', request => {
    const reason = request.failure().errorText;
    if (reason !== 'net::ERR_ABORTED') issues.add(reason + ' ' + request.url());
  });
  async function waitForStage() {
    const result = await page.waitForFunction(inspectStage, {embedded}, {timeout:180000, polling:200});
    const state = await result.jsonValue();
    if (state !== 'ready') issues.add(state);
    return state === 'ready';
  }
  try {
    await page.goto(url, {waitUntil:'domcontentloaded'});
    if (heavy) await page.getByRole('button', {name:'原画质运行'}).click();
    if (await waitForStage()) {
      const surface = embedded ? page.locator('iframe[data-atlas-host]') : page;
      const {data} = PNG.sync.read(await surface.screenshot());
      if (!data.some((value, i) => value !== data[i % 4])) issues.add('首屏为纯色');
      // Scrolling the frame into view can trigger lazy images.
      await waitForStage();
    }
  } catch (error) {
    issues.add(error.message);
    if (error.name === 'TimeoutError') {
      const state = await page.evaluate(inspectStage, {embedded, explain:true});
      if (state !== 'ready') issues.add(state);
    }
  } finally {
    await page.close();
  }
  return [...issues];
}

const channel = process.env.ATLAS_BROWSER ?? (process.platform === 'win32' ? 'msedge' : 'chrome');
const browser = await chromium.launch({channel});
const server = http.createServer(sirv(dist, {dev:true, etag:true}));
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port + '/';
  const queue = targets.entries();
  let done = 0, failures = 0;
  async function worker() {
    for (const [route, options] of queue) {
      const errors = await verify(browser, origin + route, options);
      done++;
      if (errors.length) {
        failures++;
        console.error('FAIL ' + route + '\n  ' + errors.join('\n  '));
      }
      if (done % 10 === 0) console.log(done + '/' + targets.size, route);
    }
  }
  console.log(channel, browser.version(), mobile ? '手机' : '桌面', targets.size + ' 个入口');
  await Promise.all([worker(), worker()]);
  console.log('完成 ' + done + ' 个入口，失败 ' + failures + ' 个');
  if (failures) process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
