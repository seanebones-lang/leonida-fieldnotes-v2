// Phase 3 QA: new routes, nav, rail behaviour, core/100% filters, next-unticked,
// notebook v1 compat + v2 export/import round-trip, QR render, transfer intake, deep link.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const LIVE = 'https://gtavi.nexteleven.dev';
const BASE = 'http://127.0.0.1:8937';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const server = spawn('node', ['/tmp/live-proxy.mjs'], { stdio: 'ignore' });
await sleep(1200);

// --- routes ---
const routes = ['/', '/missions/', '/missions/chapter-3.html', '/missions/mission-tourist-trap.html', '/missions/mission-slam-dunk.html',
  '/missables/', '/robbery/', '/robbery/rob-jewelry.html', '/robbery/rob-pawn-shops.html', '/codes/', '/secrets/',
  '/guides/trophy-roadmap.html', '/guides/featured-vehicles.html', '/updates/', '/changelog/',
  '/categories/collectible.html', '/categories/vehicle.html', '/categories/landmark.html', '/categories/easter.html',
  '/categories/region.html', '/categories/agriculture.html', '/categories/money.html',
  '/data/robbery.json', '/vendor/qrcode.js', '/sw.js', '/sitemap.xml'];
let routeFails = 0;
for (const r of routes) {
  const res = await fetch(LIVE + r);
  if (res.status !== 200) { routeFails++; console.log('ROUTE FAIL', r, res.status); }
}
console.log('ROUTES:', routes.length - routeFails + '/' + routes.length, 'ok');

// all 25 chapter-3 mission pages + all category pages from the sitemap
const sm = await (await fetch(LIVE + '/sitemap.xml')).text();
const smUrls = [...sm.matchAll(/<loc>(https:\/\/gtavi\.nexteleven\.dev[^<]*)<\/loc>/g)].map(m => m[1].replace('https://gtavi.nexteleven.dev', ''));
console.log('SITEMAP urls:', smUrls.length);
let smFails = 0;
for (let i = 0; i < smUrls.length; i += 12) {
  await Promise.all(smUrls.slice(i, i + 12).map(async (u) => {
    try { const res = await fetch(LIVE + (u || '/')); if (res.status !== 200) { smFails++; if (smFails < 8) console.log('SITEMAP ROUTE FAIL', u, res.status); } }
    catch (e) { smFails++; if (smFails < 8) console.log('SITEMAP ROUTE ERROR', u, String(e).slice(0, 80)); }
  }));
}
console.log('SITEMAP ROUTES:', smUrls.length - smFails + '/' + smUrls.length, 'ok');

// robbery located labels present
const rj = await (await fetch(LIVE + '/robbery/rob-jewelry.html')).text();
console.log('JEWELRY located label:', rj.includes('Located 2 of 20'));
const rp = await (await fetch(LIVE + '/robbery/rob-pawn-shops.html')).text();
console.log('PAWN located label:', rp.includes('Located 5 of 15'));
const rh = await (await fetch(LIVE + '/robbery/')).text();
console.log('HUB fences section:', rh.includes('Fences we can point to'), '| paynspray:', rh.includes('control case'));

// nav consistency on new page types
const EXPECTED = ['Map', 'Missions', 'Robbery', 'Missables', 'Codes', 'Secrets', 'Guides', 'Vehicles', 'Notebook'];
async function navLabels(path) {
  const html = await (await fetch(LIVE + path)).text();
  const m = html.match(/<nav class="main-menu"[^>]*>([\s\S]*?)<\/nav>/);
  if (!m) return null;
  return [...m[1].matchAll(/<a[^>]*>([^<]+)<\/a>/g)].map(x => x[1].trim());
}
for (const p of ['/categories/vehicle.html', '/missions/mission-tourist-trap.html', '/guides/trophy-roadmap.html', '/updates/', '/changelog/']) {
  const labels = await navLabels(p);
  console.log('NAV', JSON.stringify(labels) === JSON.stringify(EXPECTED) ? 'OK  ' : 'FAIL', p, JSON.stringify(labels) === JSON.stringify(EXPECTED) ? '' : JSON.stringify(labels));
}
// footer links on a template page
const cat = await (await fetch(LIVE + '/categories/vehicle.html')).text();
console.log('FOOTER links:', cat.includes('trophy-roadmap.html') && cat.includes('/updates/') && cat.includes('/changelog/'));
// trophy disputed + patch NOT-fixed sections
const tr = await (await fetch(LIVE + '/guides/trophy-roadmap.html')).text();
console.log('TROPHY header:', tr.includes('4/10') && tr.includes('55'), '| disputed flagged:', tr.includes('DISPUTED'), '| phases:', (tr.match(/Phase [123]/g) || []).length >= 3);
const up = await (await fetch(LIVE + '/updates/')).text();
console.log('PATCH current:', up.includes('01.002.002'), '| not-fixed section:', up.includes('did NOT fix'), '| last-checked:', up.includes('Last checked'));
// mission page: spoiler gate + missables cross-ref on Tourist Trap
const tt = await (await fetch(LIVE + '/missions/mission-tourist-trap.html')).text();
console.log('MISSION TT:', 'brief gate:', tt.includes('mission-brief') || tt.includes('Walkthrough status'), '| missables ref:', tt.includes('Closes when this mission completes'), '| next link:', tt.includes('Things to do next'));
// homepage server-rendered content
const home = await (await fetch(LIVE + '/')).text();
console.log('HOME content:', home.includes('home-content') && home.includes('How many missions?') && home.includes('categories/collectible.html') && home.includes('01.002.002'));

// --- browser ---
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const proc = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--window-size=1280,900', '--hide-scrollbars',  '--remote-debugging-port=9228',
  '--user-data-dir=/home/hatch/workspace/leonida-v2/.qa-profile-p3livebrowser', 'about:blank'
], { stdio: 'ignore' });
async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch('http://127.0.0.1:9228/json/new?' + encodeURIComponent(BASE + '/'), { method: 'PUT' });
      const j = await r.json();
      if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl;
    } catch {}
    await sleep(500);
  }
  throw new Error('no target');
}
let seq = 0; const pending = new Map(); const events = []; let ws;
function send(method, params = {}) {
  const id = ++seq;
  return new Promise((res, rej) => { pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
}
ws = new WebSocket(await getWsUrl());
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
await send('Page.navigate', { url: BASE + '/' });
await sleep(14000);

// Seed a v1 notebook, reload, verify backward compat + defaults.
console.log('SEED-V1:', JSON.stringify(await ev(`(() => { localStorage.setItem('leonida-fieldnotes:v1', JSON.stringify({schemaVersion:1,uiVersion:2,found:['mission-tourist-trap'],favorites:[],notes:{},pins:[],plan:[],revealed:[],pinOff:[],settings:{hideFound:false,spoilers:true,includeUnknown:true,favoritesOnly:false,day:true,baseMap:'fieldnotes'}})); return 'seeded'; })()`)));
await send('Page.reload'); await sleep(9000);
console.log('V1-COMPAT:', JSON.stringify(await ev(`(() => { const s = JSON.parse(localStorage.getItem('leonida-fieldnotes:v1'));
  return { foundKept: s.found.includes('mission-tourist-trap'), coreDefault: s.settings.coreOnly, hundredDefault: s.settings.hundredOnly,
    resultCount: document.querySelector('#result-count').textContent }; })()`)));

console.log('RAIL:', JSON.stringify(await ev(`(() => { const groups = [...document.querySelectorAll('.rail-group-label')].map(x => x.textContent);
  const rows = [...document.querySelectorAll('.rail-row')];
  const veh = rows.find(r => r.dataset.category === 'vehicle');
  return { groups, rowCount: rows.length, vehicleCount: veh ? veh.querySelector('.rail-count').textContent : null,
    coreChecked: document.querySelector('#rail-core').checked }; })()`)));

// Only isolate via rail name click (vehicle)
console.log('ONLY:', JSON.stringify(await ev(`(() => { const row = document.querySelector('.rail-row[data-category="vehicle"]');
  row.querySelector('.pins-name').click();
  const s = JSON.parse(localStorage.getItem('leonida-fieldnotes:v1'));
  const cats = new Set([...document.querySelectorAll('#results .result-row')].map(r => r.dataset.category));
  return { pinOffCount: s.pinOff.length, resultCats: [...cats], resultCount: document.querySelector('#result-count').textContent }; })()`)));
await ev(`(() => { document.querySelector('#clear-search').click(); return 'cleared'; })()`); await sleep(600);

// 100%-only: region guides drop out
console.log('HUNDRED:', JSON.stringify(await ev(`(() => { const before = document.querySelector('#result-count').textContent;
  document.querySelector('#rail-hundred').click();
  const after = document.querySelector('#result-count').textContent;
  const cats = new Set([...document.querySelectorAll('#results .result-row')].map(r => r.dataset.category));
  document.querySelector('#rail-hundred').click();
  return { before, after, hasRegion: cats.has('region') }; })()`)));

// Core off: bulk appears
console.log('CORE-OFF:', JSON.stringify(await ev(`(() => { document.querySelector('#rail-core').click();
  const out = { resultCount: document.querySelector('#result-count').textContent };
  document.querySelector('#rail-core').click(); return out; })()`)));

// Next unticked opens a details panel
console.log('NEXT:', JSON.stringify(await ev(`(() => { document.querySelector('#next-unticked').click();
  return { detailsVisible: !document.querySelector('#details').hidden, title: (document.querySelector('#details h2') || {}).textContent || null }; })()`)));

// Export v2 + checksum, then import round-trip into a cleared notebook
const exported = await ev(`(() => new Promise(res => { let captured = null;
  const origCreate = URL.createObjectURL;
  URL.createObjectURL = (blob) => { captured = blob; return 'blob:captured'; };
  document.querySelector('#export-backup').click();
  URL.createObjectURL = origCreate;
  captured.text().then(t => res(t)); }))()`);
const parsed = JSON.parse(exported);
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
console.log('EXPORT-V2:', JSON.stringify({ format: parsed.format, version: parsed.formatVersion, checksumOk: fnv(JSON.stringify(parsed.notebook)) === parsed.checksum, notebookKey: parsed.notebook && parsed.notebook.schemaVersion }));
writeFileSync('/tmp/p3-backup.json', exported);
console.log('IMPORT:', JSON.stringify(await ev(`(async () => { localStorage.removeItem('leonida-fieldnotes:v1'); location.reload(); return 'reloading'; })()`)));
await sleep(9000);
console.log('IMPORT2:', JSON.stringify(await ev(`(async () => { const text = ${JSON.stringify(exported)};
  const input = document.querySelector('#import-backup');
  const dt = new DataTransfer(); dt.items.add(new File([text], 'backup.json', { type: 'application/json' }));
  Object.defineProperty(input, 'files', { value: dt.files, configurable: true });
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise(r => setTimeout(r, 1200));
  const s = JSON.parse(localStorage.getItem('leonida-fieldnotes:v1'));
  const backups = JSON.parse(localStorage.getItem('leonida-fieldnotes:backups') || '[]');
  return { result: document.querySelector('#import-result').textContent, foundKept: s ? s.found.includes('mission-tourist-trap') : false,
    snapshotTaken: backups.some(b => b.reason === 'before-import') }; })()`)));

// QR renders in the data dialog
console.log('QR:', JSON.stringify(await ev(`(() => { document.querySelector('#data-open').click();
  const qr = document.querySelector('#transfer-qr');
  return { hasSvg: !!qr.querySelector('svg'), linkPrefix: document.querySelector('#transfer-link').value.slice(0, 40),
    backupRows: document.querySelectorAll('.backup-row').length,
    promise: document.querySelector('.notebook-promise') ? document.querySelector('.notebook-promise').textContent.slice(0, 30) : null }; })()`)));

// Transfer intake: fresh-ish state, open a #transfer= link carrying a mission tick
const payload = Buffer.from(JSON.stringify({ v: 1, f: ['mission-slam-dunk'], fav: [] })).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
await send('Page.navigate', { url: BASE + '/#transfer=' + payload });
await sleep(9000);
console.log('TRANSFER:', JSON.stringify(await ev(`(() => { const s = JSON.parse(localStorage.getItem('leonida-fieldnotes:v1'));
  return { merged: s.found.includes('mission-slam-dunk'), keptOld: s.found.includes('mission-tourist-trap'), hashCleaned: !location.hash.includes('transfer') }; })()`)));

// Deep link still works (community place, core filter on)
await send('Page.navigate', { url: BASE + '/#place=community-b2' });
await sleep(9000);
console.log('DEEPLINK:', JSON.stringify(await ev(`(() => ({ detailsVisible: !document.querySelector('#details').hidden,
  title: (document.querySelector('#details h2') || {}).textContent || null }))()`)));

// Story dialog: mission name now links to its own page; robbery located buttons exist
console.log('DIALOG:', JSON.stringify(await ev(`(() => { document.querySelector('.story-open').click();
  const dlg = document.querySelector('#story-dialog');
  const tt = [...dlg.querySelectorAll('a.story-row-link')].find(a => a.textContent.includes('Tourist Trap'));
  document.querySelector('[data-story-tab="robbery"]').click();
  const rob = document.querySelector('#story-robbery');
  return { touristTrapHref: tt ? tt.getAttribute('href') : null,
    locatedButtons: [...rob.querySelectorAll('button')].filter(b => b.textContent.startsWith('Show on map:')).length,
    fencesHeading: rob.textContent.includes('Fences we can point to') }; })()`)));

const errs = events.filter(e =>
  (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') ||
  (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') ||
  e.method === 'Runtime.exceptionThrown');
const tunnel = errs.filter(e => JSON.stringify(e.params).includes('ERR_TUNNEL'));
console.log('PAGE ERRORS total:', errs.length, '| tunnel/photo-proxy noise:', tunnel.length, '| app errors:', errs.length - tunnel.length);
for (const e of errs.slice(0, 6)) {
  const d = e.params.entry || e.params.exceptionDetails || {};
  console.log('ERR:', (d.text || (d.exception && d.exception.description) || '').slice(0, 200));
}
ws.close(); proc.kill(); server.kill();
process.exit(0);
