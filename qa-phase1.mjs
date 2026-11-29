// Phase 1 QA: boot, story dialog, tick persistence across reload, tabs, map-match, deep link.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const URL = 'http://127.0.0.1:8931/';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const proc = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--window-size=1280,900', '--hide-scrollbars', '--remote-debugging-port=9224',
  '--user-data-dir=/home/hatch/workspace/leonida-v2/.qa-profile-p1', 'about:blank'
], { stdio: 'ignore' });

async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch('http://127.0.0.1:9224/json/new?' + encodeURIComponent(URL), { method: 'PUT' });
      const j = await r.json();
      if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl;
    } catch {}
    await sleep(500);
  }
  throw new Error('no target');
}

let seq = 0;
const pending = new Map();
const events = [];
let ws;
function send(method, params = {}) {
  const id = ++seq;
  return new Promise((res, rej) => { pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
}
const wsUrl = await getWsUrl();
ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
  else if (m.method) events.push(m);
});
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result.value;
};

await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await sleep(9000);

console.log('BOOT:', JSON.stringify(await ev(`(() => ({ canvas: !!document.querySelector('.maplibregl-canvas'),
  places: (document.body.innerText.match(/\\d+ places/) || [null])[0],
  ready: document.body.dataset.ready || null,
  storageWarning: !document.querySelector('#storage-warning').hidden }))()`)));

// Open the story dialog and inspect chapters.
console.log('OPEN:', JSON.stringify(await ev(`(() => { document.querySelector('.story-open').click();
  const dlg = document.querySelector('#story-dialog');
  const rows = dlg.querySelectorAll('#story-chapters .story-row').length;
  const head = dlg.querySelector('#story-chapters .story-note').textContent.slice(0, 90);
  return { open: dlg.open, chapterSections: dlg.querySelectorAll('#story-chapters .story-chapter').length, missionRows: rows, head }; })()`)));

// Tick Tourist Trap (inside chapter-1 details) and a missable.
console.log('TICK:', JSON.stringify(await ev(`(() => {
  const dlg = document.querySelector('#story-dialog');
  const row = [...dlg.querySelectorAll('#story-chapters .story-row')].find(r => r.textContent.includes('Tourist Trap'));
  row.querySelector('input[type=checkbox]').click();
  document.querySelector('[data-story-tab="missables"]').click();
  const mrow = [...dlg.querySelectorAll('#story-missables .story-row')].find(r => r.textContent.includes('Family Savings'));
  mrow.querySelector('input[type=checkbox]').click();
  const stored = JSON.parse(localStorage.getItem('leonida-fieldnotes:v1'));
  return { found: stored.found, keys: Object.keys(stored).sort(), pinOff: stored.pinOff, schemaVersion: stored.schemaVersion };
})()`)));

// Reload: persistence + notebook still valid (no storage warning), counts updated.
await send('Page.reload'); await sleep(9000);
console.log('RELOAD:', JSON.stringify(await ev(`(() => { document.querySelector('.story-open').click();
  const dlg = document.querySelector('#story-dialog');
  const head = dlg.querySelector('#story-chapters .story-note').textContent.slice(0, 60);
  const row = [...dlg.querySelectorAll('#story-chapters .story-row')].find(r => r.textContent.includes('Tourist Trap'));
  return { head, touristTrapTicked: row.querySelector('input[type=checkbox]').checked,
    storageWarning: !document.querySelector('#storage-warning').hidden }; })()`)));

// Tabs: robbery cards, codes content.
console.log('TABS:', JSON.stringify(await ev(`(() => { const dlg = document.querySelector('#story-dialog');
  document.querySelector('[data-story-tab="robbery"]').click();
  const robberyCards = dlg.querySelectorAll('#story-robbery .story-card').length;
  const hasHeat = dlg.querySelector('#story-robbery').textContent.includes('Wanted / Heat');
  const hasRandy = dlg.querySelector('#story-robbery').textContent.includes('30,000');
  document.querySelector('[data-story-tab="codes"]').click();
  const codesText = dlg.querySelector('#story-codes').textContent;
  return { robberyCards, hasHeat, hasRandy, has092319: codesText.includes('092319'),
    hasRandomised: codesText.includes('Randomised per visit'), hasKeyCloner: codesText.includes('Key Cloner') }; })()`)));

const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync('/home/hatch/workspace/leonida-v2/qa-shot-story.png', Buffer.from(shot.data, 'base64'));
console.log('screenshot: qa-shot-story.png');

// Places-on-map from the pawn card.
console.log('MAPMATCH:', JSON.stringify(await ev(`(() => { const dlg = document.querySelector('#story-dialog');
  document.querySelector('[data-story-tab="robbery"]').click();
  const btn = [...dlg.querySelectorAll('#story-robbery button')].find(b => b.textContent === 'Places on the map');
  btn.click();
  return { dialogOpen: dlg.open, searchValue: document.querySelector('#search').value,
    resultCount: document.querySelector('#result-count').textContent }; })()`)));
await sleep(600);

// Deep link in a fresh navigation.
await send('Page.navigate', { url: URL + '#place=community-b2' });
await sleep(9000);
console.log('DEEPLINK:', JSON.stringify(await ev(`(() => ({ detailsVisible: !document.querySelector('#details').hidden,
  title: (document.querySelector('#details h2') || {}).textContent || null }))()`)));

const errs = events.filter(e =>
  (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') ||
  (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') ||
  e.method === 'Runtime.exceptionThrown');
for (const e of errs.slice(0, 10)) {
  const d = e.params.entry || e.params.exceptionDetails || {};
  console.log('PAGE-ERROR:', (d.text || (d.exception && d.exception.description) || '').slice(0, 300));
}
console.log('total page errors:', errs.length);
ws.close(); proc.kill();
process.exit(0);
