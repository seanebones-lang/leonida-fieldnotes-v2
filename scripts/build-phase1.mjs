/* Phase 1 static pages: missions, missables, robbery, codes.
   Generates indexable HTML from dist/data/{missions,missables,robbery,codes}.json
   in the same template as the existing acts/tips pages. Run: node scripts/build-phase1.mjs */
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = async p => JSON.parse(await readFile(new URL(p, root), 'utf8'));
const missions = await read('dist/data/missions.json');
const missables = await read('dist/data/missables.json');
const robbery = await read('dist/data/robbery.json');
const codes = await read('dist/data/codes.json');

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const STYLE = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#150a22;color:#fdf4ff;font:16px/1.55 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:28px 18px 56px}a{color:#67e8f9}header.site{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:22px}.brand{font-weight:800;letter-spacing:.04em;color:#e8e4da;text-decoration:none}.brand i{color:#ff7ad9;font-style:normal}nav a{margin-left:14px;font-size:14px}.eyebrow{font-size:12px;letter-spacing:.14em;color:#ffb25e;text-transform:uppercase}h1{font-size:30px;line-height:1.15;margin:6px 0 10px}h2{font-size:20px;margin:28px 0 8px}.meta{color:#c9b3e0;font-size:14px}.card{display:block;background:#1e0f36;border:1px solid #3a2260;border-radius:12px;padding:14px 16px;margin:10px 0;text-decoration:none;color:#fdf4ff}.card b{display:block;font-size:17px}.card span{color:#c9b3e0;font-size:14px}details{background:#1e0f36;border:1px solid #3a2260;border-radius:12px;padding:12px 16px;margin:16px 0}summary{cursor:pointer;font-weight:700}.badge{display:inline-block;border:1px solid #ffb25e;color:#ffb25e;border-radius:999px;padding:1px 9px;font-size:12px;margin-right:6px}.badge.confirmed{background:#ffb25e;color:#33092b;font-weight:700}.badge.disputed{border-color:#fda4af;color:#fda4af}.badge.single{border-color:#a78bfa;color:#c4b5fd}footer{margin-top:40px;border-top:1px solid #3a2260;padding-top:16px;color:#c9b3e0;font-size:13px}.cta{display:inline-block;background:linear-gradient(100deg,#ff7ad9,#ffb25e);color:#33092b;font-weight:700;border-radius:10px;padding:10px 16px;text-decoration:none;margin:14px 0}ul,ol{padding-left:20px}li{margin:5px 0}table{border-collapse:collapse;width:100%;margin:12px 0}th,td{border:1px solid #3a2260;padding:8px 10px;text-align:left;font-size:14.5px;vertical-align:top}th{background:#1e0f36}.code{font-size:24px;font-weight:700;letter-spacing:.16em}`;
const FOOTER = `<footer><p>Leonida Fieldnotes is an independent, unofficial fan companion for Grand Theft Auto VI. It is not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. Every guide is sourced from a published report and labelled with its confidence tier; nothing here is presented as personally verified in-game, and no position is pinned without reliable coordinate evidence.</p><p>Map data © GTADB.ORG contributors, CC BY 4.0 — <a href="https://map.gtadb.org">GTA VI Landmarks Data</a>. Interactive basemaps: the Fieldnotes custom map, drawn by NextEleven · Rockstar's official printed map of Leonida (© Rockstar Games, fan use) · YANIS / gta6map community reconstruction.</p><p><a href="../privacy.html">Privacy</a> · <a href="../index.html">Open the interactive map</a></p></footer>`;
const nav = prefix => `<header class="site"><a class="brand" href="${prefix}index.html">FIELDNOTES<i>.</i></a><nav><a href="${prefix}index.html">Map</a><a href="${prefix}guides/index.html">Guides</a><a href="${prefix}acts/index.html">Chapters</a><a href="${prefix}missions/index.html">Missions</a><a href="${prefix}robbery/index.html">Robbery</a><a href="${prefix}codes/index.html">Codes</a></nav></header>`;
function page({ title, desc, path, prefix, eyebrow, h1, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://gtavi.nexteleven.dev/${path}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://gtavi.nexteleven.dev/${path}">
<meta property="og:image" content="https://gtavi.nexteleven.dev/assets/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="https://gtavi.nexteleven.dev/assets/og-image.jpg">
<link rel="icon" href="${prefix}assets/fieldnotes.svg" type="image/svg+xml">
<style>${STYLE}</style>
</head>
<body>
<main>
${nav(prefix)}
<span class="eyebrow">${esc(eyebrow)}</span>
<h1>${esc(h1)}</h1>
${body}
<a class="cta" href="${prefix}index.html">Open the interactive map — progress ticks live in Story &amp; crime</a>
${FOOTER}
</main>
</body>
</html>
`;
}
const tierBadge = t => t === 'confirmed' ? '<span class="badge confirmed">Confirmed</span>'
  : t === 'disputed' ? '<span class="badge disputed">Disputed</span>'
  : t === 'single-source' ? '<span class="badge single">Single source</span>'
  : '<span class="badge">Reported</span>';
const out = async (path, html) => { await writeFile(new URL('dist/' + path, root), html); console.log('wrote', path); };

/* ---------- missions ---------- */
await mkdir(new URL('dist/missions', root), { recursive: true });
{
  const cards = missions.chapters.map(ch => {
    const list = missions.missions.filter(m => m.chapter === ch.id);
    const man = list.filter(m => m.kind === 'mandatory').length;
    const opt = list.filter(m => m.kind === 'optional').length;
    return `<a class="card" href="../missions/${ch.id}.html"><b>${esc(ch.order === 0 ? ch.name : ch.name + ': ' + ch.title)}</b><span>${man} mandatory missions${opt ? ' + ' + opt + ' optional' : ''}. ${esc(ch.summary)}</span></a>`;
  }).join('\n');
  const body = `<p><strong>Quick answer: 91 mandatory story missions</strong> across a Prologue and 5 chapters, taking roughly 60–80 hours. The in-game Story Recap reads 93 because it also counts two optional Chapter 2 missions. GTA VI has <strong>no gold medals, no hidden mission objectives and no mission replay</strong> — what matters per mission is what it unlocks, what it pays, what choices change, and what closes forever. That is what these pages track. Checked ${esc(missions.checked)}.</p>
<p class="meta">${esc(missions.countNote)}</p>
${cards}
<h2>Sources</h2>
${missions.sources.map(s => `<p>Source: <a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> — ${esc(s.author)}.</p>`).join('\n')}`;
  await out('missions/index.html', page({ title: 'GTA 6 All Missions List — 91 Story Missions by Chapter | Leonida Fieldnotes', desc: 'Every GTA 6 story mission in order: 91 mandatory missions across the Prologue and 5 chapters, with unlocks, rewards, missables and points of no return — sourced and tier-labelled.', path: 'missions/index.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Missions', h1: 'GTA 6 missions — all 91 story missions, in order', body }));
}
for (let i = 0; i < missions.chapters.length; i++) {
  const ch = missions.chapters[i];
  const list = missions.missions.filter(m => m.chapter === ch.id);
  const rows = list.map(m => {
    const bits = [];
    if (m.kind === 'optional') bits.push('<span class="badge">Optional</span>');
    if (m.ponr) bits.push('<span class="badge disputed">Point of no return</span>');
    if (m.character) bits.push(`<span class="badge">Play as ${esc(m.character)}</span>`);
    bits.push(tierBadge(m.tier));
    const detail = [
      m.reward ? `<div><strong>Reward:</strong> ${esc(m.reward)}</div>` : '',
      m.unlocks ? m.unlocks.map(u => `<div><strong>Unlocks:</strong> ${esc(u)}</div>`).join('') : '',
      m.note ? `<div>${esc(m.note)}</div>` : '',
    ].join('');
    return `<tr><td>${m.order}</td><td><strong>${esc(m.name)}</strong> ${bits.join(' ')}${detail}</td></tr>`;
  }).join('\n');
  const prev = missions.chapters[i - 1], next = missions.chapters[i + 1];
  const navLinks = `<p class="meta">${prev ? `<a href="../missions/${prev.id}.html">← ${esc(prev.order === 0 ? prev.name : prev.name + ': ' + prev.title)}</a> · ` : ''}<a href="../missions/index.html">All chapters</a>${next ? ` · <a href="../missions/${next.id}.html">${esc(next.order === 0 ? next.name : next.name + ': ' + next.title)} →</a>` : ''}</p>`;
  const body = `<p>${esc(ch.summary)}</p>
<table><tr><th>#</th><th>Mission</th></tr>${rows}</table>
${navLinks}`;
  const name = ch.order === 0 ? ch.name : ch.name + ': ' + ch.title;
  await out(`missions/${ch.id}.html`, page({ title: `${name} — GTA 6 Missions, Unlocks & Rewards | Leonida Fieldnotes`, desc: ch.summary, path: `missions/${ch.id}.html`, prefix: '../', eyebrow: 'Missions', h1: `${name} — missions in order`, body }));
}

/* ---------- missables ---------- */
await mkdir(new URL('dist/missables', root), { recursive: true });
{
  const rows = missables.items.map(it => `<tr><td><strong>${esc(it.title)}</strong> ${tierBadge(it.tier)}<div>${esc(it.detail)}</div><div class="meta">Source: <a href="${esc(it.source.url)}" rel="noopener">${esc(it.source.title)}</a> — ${esc(it.source.author)}</div></td><td>${esc(it.chapter)}</td><td>${esc(it.deadline)}</td></tr>`).join('\n');
  const body = `<p>${esc(missables.intro)} Checked ${esc(missables.checked)}.</p>
<table><tr><th>Missable</th><th>Where</th><th>Deadline</th></tr>${rows}</table>
<p>Related: <a href="../missions/index.html">the full mission list</a> flags the two points of no return — <a href="../missions/chapter-1.html">Tourist Trap</a> and <a href="../missions/chapter-2.html">Checking Out</a> — in place.</p>`;
  await out('missables/index.html', page({ title: 'GTA 6 Missables & Points of No Return — The Complete Checklist | Leonida Fieldnotes', desc: 'Everything that closes forever in GTA 6: the Tourist Trap wipe, Family Savings, Shirley\u2019s Chapter 1 missions, Strange Noises, the Starlet Motel cards, and the save habits that protect you — with deadlines.', path: 'missables/index.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Missables', h1: 'GTA 6 missables & points of no return', body }));
}

/* ---------- robbery ---------- */
await mkdir(new URL('dist/robbery', root), { recursive: true });
{
  const rows = robbery.types.map(t => `<tr><td><a href="../robbery/${t.id}.html"><strong>${esc(t.name)}</strong></a> ${tierBadge(t.tier)}</td><td>${esc(t.count)}</td><td>${esc(t.unlock)}</td><td>${esc(t.payout)}</td><td>${esc(t.risk)}</td></tr>`).join('\n');
  const byChapter = robbery.moneyByChapter.map(r => `<li><strong>${esc(r.chapter)}:</strong> ${esc(r.line)}</li>`).join('\n');
  const body = `<p>${esc(robbery.intro)}</p>
<table><tr><th>Target</th><th>Count</th><th>Unlocks</th><th>Reported pay</th><th>Risk</th></tr>${rows}</table>
<h2>Money by chapter</h2><ul>${byChapter}</ul>
<h2>Selling stolen cars</h2>
<p>${esc(robbery.carResale.intro)}</p>
<table><tr><th>Tracker</th><th>Buyer</th><th>Pay</th><th>Unlock</th><th>Caps & rules</th></tr>${robbery.carResale.buyers.map(b => `<tr><td>${esc(b.tier)}</td><td>${esc(b.buyer)}</td><td>${esc(b.pay)}</td><td>${esc(b.unlock)}</td><td>${esc(b.cap)}</td></tr>`).join('')}</table>
<ol>${robbery.carResale.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
<h2>Wanted / Heat — how escapes work</h2>
<p>${esc(robbery.heat.intro)}</p>
${robbery.heat.steps.map(s => `<p><strong>${esc(s.title)}.</strong> ${esc(s.detail)}</p>`).join('\n')}
<p class="meta">Checked ${esc(robbery.checked)}. Payouts are reported ranges from the guides cited on each target page, labelled with their confidence tier — not personally verified.</p>`;
  await out('robbery/index.html', page({ title: 'GTA 6 Robbery Guide — Banks, Jewellery, Vaults, Payouts & Escapes | Leonida Fieldnotes', desc: 'The complete GTA 6 robbery system: every target type with counts, unlock chapters, reported payout ranges, completion conditions, cooldowns, prep checklists and the Heat escape sequence.', path: 'robbery/index.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Robbery', h1: 'GTA 6 robbery — every target, every payout, every escape', body }));
}
for (const t of robbery.types) {
  const meta = [['Targets', t.count], ['Unlocks', t.unlock], ['Reported pay', t.payout], ['Counts when', t.completion], ['Cooldown', t.cooldown], ['Risk', t.risk], ['Fence / sale', t.fence]]
    .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
  const body = `<p>${tierBadge(t.tier)}</p>
<table>${meta}</table>
<h2>Strategy</h2><p>${esc(t.strategy)}</p>
<h2>Prep checklist</h2><ul>${t.prep.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>Steps</h2><ol>${t.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
<h2>Escape</h2><p>${esc(t.escape)}</p>
<p>Full system: <a href="../robbery/index.html">Wanted / Heat — how escapes work</a>.</p>
<h2>Sources</h2>
${t.sources.map(s => `<p>Source: <a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> — ${esc(s.author)}.</p>`).join('\n')}`;
  await out(`robbery/${t.id}.html`, page({ title: `How to Rob ${esc(t.name)} in GTA 6 — Payouts, Prep & Escape | Leonida Fieldnotes`, desc: t.strategy, path: `robbery/${t.id}.html`, prefix: '../', eyebrow: 'Robbery strategy', h1: `Robbing ${esc(t.name)} in GTA 6`, body }));
}

/* ---------- codes ---------- */
await mkdir(new URL('dist/codes', root), { recursive: true });
{
  const codeRows = codes.codes.map(c => `<tr><td><strong>${esc(c.name)}</strong> ${tierBadge(c.tier)}<div>${esc(c.context)}</div><div class="meta">Source: <a href="${esc(c.source.url)}" rel="noopener">${esc(c.source.title)}</a> — ${esc(c.source.author)}</div></td><td>${c.code ? `<span class="code">${esc(c.code)}</span>` : esc(c.kind === 'randomised' ? 'Randomised per visit' : 'Disputed — see notes')}</td></tr>`).join('\n');
  const itemRows = codes.keyItems.map(k => `<tr><td><strong>${esc(k.name)}</strong> ${tierBadge(k.tier)}<div>${esc(k.effect)}</div><div class="meta">Source: <a href="${esc(k.source.url)}" rel="noopener">${esc(k.source.title)}</a> — ${esc(k.source.author)}</div></td><td>${esc(k.unlock)}</td></tr>`).join('\n');
  const body = `<p>${esc(codes.intro)} Checked ${esc(codes.checked)}.</p>
<h2>Fixed codes</h2>
<table><tr><th>Code for</th><th>Code</th></tr>${codeRows}</table>
<h2>Key items — the tools that open the game</h2>
<table><tr><th>Item</th><th>Unlocks</th></tr>${itemRows}</table>`;
  await out('codes/index.html', page({ title: 'GTA 6 Codes & Key Items — Fixed Codes, Randomised Safes, Slim Jim, Key Cloner | Leonida Fieldnotes', desc: 'Every fixed GTA 6 keypad and safe code with its source and confidence tier, the codes that are honestly disputed or randomised, and the key items — Slim Jim, Snap Gun, Key Cloner, Dye Pack Jammer — with their unlock missions.', path: 'codes/index.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Keys & codes', h1: 'GTA 6 codes & key items', body }));
}
console.log('Phase 1 static pages built.');
