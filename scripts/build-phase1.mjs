/* Phase 1 static pages: missions, missables, robbery, codes.
   Generates indexable HTML from dist/data/{missions,missables,robbery,codes}.json
   in the shared template (scripts/page-template.mjs). Run: node scripts/build-phase1.mjs
   Phase 2 additions: unified main menu, per-mission anchors, the mission picker
   on the hub, Chapter 1/2 walkthrough links, JSON-LD. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { esc, page, tierBadge } from './page-template.mjs';

const root = new URL('../', import.meta.url);
const read = async p => JSON.parse(await readFile(new URL(p, root), 'utf8'));
const missions = await read('dist/data/missions.json');
const missables = await read('dist/data/missables.json');
const robbery = await read('dist/data/robbery.json');
const codes = await read('dist/data/codes.json');

const out = async (path, html) => { await writeFile(new URL('dist/' + path, root), html); console.log('wrote', path); };
const chName = ch => ch.order === 0 ? ch.name : ch.name + ': ' + ch.title;
const WALKTHROUGHS = { 'chapter-1': 1, 'chapter-2': 2 };

/* ---------- missions ---------- */
await mkdir(new URL('dist/missions', root), { recursive: true });
{
  const cards = missions.chapters.map(ch => {
    const list = missions.missions.filter(m => m.chapter === ch.id);
    const man = list.filter(m => m.kind === 'mandatory').length;
    const opt = list.filter(m => m.kind === 'optional').length;
    return `<a class="card" href="../missions/${ch.id}.html"><b>${esc(chName(ch))}</b><span>${man} mandatory missions${opt ? ' + ' + opt + ' optional' : ''}. ${esc(ch.summary)}</span></a>`;
  }).join('\n');
  const pickerLists = missions.chapters.map(ch => {
    const list = missions.missions.filter(m => m.chapter === ch.id);
    const rows = list.map(m => `<li data-name="${esc(m.name.toLowerCase())}"><a href="../missions/${m.id}.html">${esc(m.name)}</a>${m.kind === 'optional' ? ' <span class="badge">Optional</span>' : ''}${m.ponr ? ' <span class="badge disputed">Point of no return</span>' : ''}</li>`).join('\n');
    return `<section class="picker-list" data-list="${ch.id}"><h3>${esc(chName(ch))}</h3><ol>${rows}</ol></section>`;
  }).join('\n');
  const pickerTabs = missions.chapters.map(ch => `<button class="picker-tab${ch.id === 'chapter-1' ? ' active' : ''}" data-pick="${ch.id}" type="button">${esc(ch.order === 0 ? 'Prologue' : ch.name)}</button>`).join('');
  const picker = `<h2>Pick a mission</h2>
<p class="meta">Choose a chapter, or type a mission name — every row jumps straight to that mission's own page. Two taps, phone included.</p>
<div class="picker-tabs" role="tablist" aria-label="Choose a chapter">${pickerTabs}</div>
<label class="picker-search">Find a mission by name<input id="mission-filter" type="search" placeholder="e.g. Tourist Trap" autocomplete="off"></label>
<div id="picker-lists">${pickerLists}</div>
<p class="meta" id="picker-empty" hidden>No mission matches that name.</p>
<script>(function(){var tabs=[].slice.call(document.querySelectorAll('.picker-tab'));var lists=[].slice.call(document.querySelectorAll('.picker-list'));var input=document.getElementById('mission-filter');var empty=document.getElementById('picker-empty');var active='chapter-1';function show(){var q=(input.value||'').trim().toLowerCase();var any=false;lists.forEach(function(l){var vis=0;[].slice.call(l.querySelectorAll('li')).forEach(function(r){var hit=!q||r.getAttribute('data-name').indexOf(q)>-1;r.style.display=hit?'':'none';if(hit)vis++;});var on=q?vis>0:l.getAttribute('data-list')===active;l.style.display=on?'':'none';if(on&&vis>0)any=true;});empty.hidden=any;}tabs.forEach(function(t){t.addEventListener('click',function(){active=t.getAttribute('data-pick');tabs.forEach(function(x){x.classList.toggle('active',x===t);});input.value='';show();});});input.addEventListener('input',show);show();})();</script>`;
  const body = `<p><strong>Quick answer: 91 mandatory story missions</strong> across a Prologue and 5 chapters, taking roughly 60–80 hours. The in-game Story Recap reads 93 because it also counts two optional Chapter 2 missions. GTA VI has <strong>no gold medals, no hidden mission objectives and no mission replay</strong> — what matters per mission is what it unlocks, what it pays, what choices change, and what closes forever. That is what these pages track. Checked ${esc(missions.checked)}.</p>
<p class="meta">${esc(missions.countNote)}</p>
${picker}
<h2>Chapters</h2>
${cards}
<p>Full step-by-step walkthroughs: <a href="../missions/chapter-1-walkthrough.html">Chapter 1 — Just Like Paradise</a> · <a href="../missions/chapter-2-walkthrough.html">Chapter 2 — Paradise Lost</a>. Short answers: <a href="../missions/how-many-missions.html">How many missions are in GTA 6?</a> · <a href="../missions/how-long-to-beat.html">How long to beat &amp; the 100% requirements</a></p>
<p>Planning the long game: <a href="../guides/trophy-roadmap.html">the trophy roadmap</a> (55 trophies, one playthrough) · <a href="../updates/">the patch tracker</a> (every update, and what it did not fix).</p>
<h2>Sources</h2>
${missions.sources.map(s => `<p>Source: <a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> — ${esc(s.author)}.</p>`).join('\n')}`;
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'GTA 6 story missions by chapter', itemListElement: missions.chapters.map((ch, i) => ({ '@type': 'ListItem', position: i + 1, name: chName(ch), url: `https://gtavi.nexteleven.dev/missions/${ch.id}.html` })) };
  await out('missions/index.html', page({ title: 'GTA 6 All Missions List — 91 Story Missions by Chapter | Leonida Fieldnotes', desc: 'Every GTA 6 story mission in order: 91 mandatory missions across the Prologue and 5 chapters, with unlocks, rewards, missables and points of no return — sourced and tier-labelled.', path: 'missions/index.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Missions', h1: 'GTA 6 missions — all 91 story missions, in order', body, ld }));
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
    return `<tr id="${m.id}"><td>${m.order}</td><td><strong>${esc(m.name)}</strong> ${bits.join(' ')} <a href="../missions/${m.id}.html">Mission page →</a>${detail}</td></tr>`;
  }).join('\n');
  const prev = missions.chapters[i - 1], next = missions.chapters[i + 1];
  const navLinks = `<p class="meta">${prev ? `<a href="../missions/${prev.id}.html">← ${esc(chName(prev))}</a> · ` : ''}<a href="../missions/index.html">All chapters</a>${next ? ` · <a href="../missions/${next.id}.html">${esc(chName(next))} →</a>` : ''}</p>`;
  const wt = WALKTHROUGHS[ch.id] ? `<a class="card" href="../missions/${ch.id}-walkthrough.html"><b>▶ Chapter ${WALKTHROUGHS[ch.id]} walkthrough — step by step</b><span>The full route through this chapter in order: prep, the missables on the way, the money gates, and the checklist to clear before the point of no return.</span></a>` : '';
  const body = `<p>${esc(ch.summary)}</p>
${wt}
<table><tr><th>#</th><th>Mission</th></tr>${rows}</table>
${navLinks}`;
  const name = chName(ch);
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: `${name} — GTA 6 missions`, itemListElement: list.map((m, j) => ({ '@type': 'ListItem', position: j + 1, name: m.name, url: `https://gtavi.nexteleven.dev/missions/${ch.id}.html#${m.id}` })) };
  await out(`missions/${ch.id}.html`, page({ title: `${name} — GTA 6 Missions, Unlocks & Rewards | Leonida Fieldnotes`, desc: ch.summary, path: `missions/${ch.id}.html`, prefix: '../', eyebrow: 'Missions', h1: `${name} — missions in order`, body, ld }));
}

/* ---------- missables ---------- */
await mkdir(new URL('dist/missables', root), { recursive: true });
{
  const rows = missables.items.map(it => `<tr><td><strong>${esc(it.title)}</strong> ${tierBadge(it.tier)}<div>${esc(it.detail)}</div><div class="meta">Source: <a href="${esc(it.source.url)}" rel="noopener">${esc(it.source.title)}</a> — ${esc(it.source.author)}</div></td><td>${esc(it.chapter)}</td><td>${esc(it.deadline)}</td></tr>`).join('\n');
  const body = `<p>${esc(missables.intro)} Checked ${esc(missables.checked)}.</p>
<table><tr><th>Missable</th><th>Where</th><th>Deadline</th></tr>${rows}</table>
<p>Related: <a href="../missions/index.html">the full mission list</a> flags the two points of no return — <a href="../missions/chapter-1.html">Tourist Trap</a> and <a href="../missions/chapter-2.html">Checking Out</a> — in place. The walkthroughs work the missables into the route: <a href="../missions/chapter-1-walkthrough.html">Chapter 1 walkthrough</a> · <a href="../missions/chapter-2-walkthrough.html">Chapter 2 walkthrough</a>.</p>`;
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
<p>Short answer version: <a href="../robbery/how-to-make-money-fast.html">How to make money fast in GTA 6</a> — the full ladder on one page.</p>
<h2>Selling stolen cars</h2>
<p>${esc(robbery.carResale.intro)}</p>
<table><tr><th>Tracker</th><th>Buyer</th><th>Pay</th><th>Unlock</th><th>Caps & rules</th></tr>${robbery.carResale.buyers.map(b => `<tr><td>${esc(b.tier)}</td><td>${esc(b.buyer)}</td><td>${esc(b.pay)}</td><td>${esc(b.unlock)}</td><td>${esc(b.cap)}</td></tr>`).join('')}</table>
<ol>${robbery.carResale.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
<h2>Fences we can point to</h2>
<p>${esc(robbery.locatedFencesNote)}</p>
<table><tr><th>Place</th><th>Area</th><th>Note</th><th>Map</th></tr>${robbery.locatedFences.map(l => `<tr><td><strong>${esc(l.name)}</strong></td><td>${esc(l.region || '—')}</td><td>${esc(l.note)}</td><td><a href="../#place=${esc(l.id)}">Show on the map</a></td></tr>`).join('')}</table>
<h2>Pay ’n’ Spray — the control case</h2>
<p>${esc(robbery.paynSprayLocatedNote)}</p>
<table><tr><th>Place</th><th>Area</th><th>Note</th><th>Map</th></tr>${robbery.paynSprayLocated.map(l => `<tr><td><strong>${esc(l.name)}</strong></td><td>${esc(l.region || '—')}</td><td>${esc(l.note)}</td><td><a href="../#place=${esc(l.id)}">Show on the map</a></td></tr>`).join('')}</table>
<h2>Wanted / Heat — how escapes work</h2>
<p>${esc(robbery.heat.intro)}</p>
${robbery.heat.steps.map(s => `<p><strong>${esc(s.title)}.</strong> ${esc(s.detail)}</p>`).join('\n')}
<p class="meta">Checked ${esc(robbery.checked)}. Payouts are reported ranges from the guides cited on each target page, labelled with their confidence tier — not personally verified.</p>`;
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'GTA 6 robbery strategy guides', itemListElement: robbery.types.map((t, j) => ({ '@type': 'ListItem', position: j + 1, name: t.name, url: `https://gtavi.nexteleven.dev/robbery/${t.id}.html` })) };
  await out('robbery/index.html', page({ title: 'GTA 6 Robbery Guide — Banks, Jewellery, Vaults, Payouts & Escapes | Leonida Fieldnotes', desc: 'The complete GTA 6 robbery system: every target type with counts, unlock chapters, reported payout ranges, completion conditions, cooldowns, prep checklists and the Heat escape sequence.', path: 'robbery/index.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Robbery', h1: 'GTA 6 robbery — every target, every payout, every escape', body, ld }));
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
${(t.located || t.locatedNote) ? `<h2>Located so far</h2>
${t.locatedNote ? `<p>${esc(t.locatedNote)}</p>` : ''}
${t.located && t.located.length ? `<table><tr><th>Place</th><th>Area</th><th>Note</th><th>Map</th></tr>${t.located.map(l => `<tr><td><strong>${esc(l.name)}</strong></td><td>${esc(l.region || '—')}</td><td>${esc(l.note)}</td><td><a href="../#place=${esc(l.id)}">Show on the map</a></td></tr>`).join('')}</table>` : ''}` : ''}
<p>Full system: <a href="../robbery/index.html">Wanted / Heat — how escapes work</a> · <a href="../robbery/how-to-make-money-fast.html">How to make money fast</a>.</p>
<h2>Sources</h2>
${t.sources.map(s => `<p>Source: <a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> — ${esc(s.author)}.</p>`).join('\n')}`;
  await out(`robbery/${t.id}.html`, page({ title: `How to Rob ${esc(t.name)} in GTA 6 — Payouts, Prep & Escape | Leonida Fieldnotes`, desc: t.strategy, path: `robbery/${t.id}.html`, prefix: '../', eyebrow: 'Robbery strategy', h1: `Robbing ${esc(t.name)} in GTA 6`, body }));
}

/* ---------- codes ---------- */
await mkdir(new URL('dist/codes', root), { recursive: true });
{
  const reveal = c => c.code ? `<details><summary>Reveal code</summary><span class="code">${esc(c.code)}</span></details>` : esc(c.kind === 'randomised' ? 'Randomised per visit' : 'Disputed — see notes');
  const codeRows = codes.codes.map(c => `<tr><td><strong>${esc(c.name)}</strong> ${tierBadge(c.tier)}<div>${esc(c.context)}</div><div class="meta">Source: <a href="${esc(c.source.url)}" rel="noopener">${esc(c.source.title)}</a> — ${esc(c.source.author)}</div></td><td>${reveal(c)}</td></tr>`).join('\n');
  const itemRows = codes.keyItems.map(k => `<tr><td><strong>${esc(k.name)}</strong> ${tierBadge(k.tier)}<div>${esc(k.effect)}</div><div class="meta">Source: <a href="${esc(k.source.url)}" rel="noopener">${esc(k.source.title)}</a> — ${esc(k.source.author)}</div></td><td>${esc(k.unlock)}</td></tr>`).join('\n');
  const cheatCats = [...new Set(codes.cheats.map(c => c.category))];
  const cheatSections = cheatCats.map(cat => {
    const rows = codes.cheats.filter(c => c.category === cat).map(c => `<tr><td><strong>${esc(c.name)}</strong> ${tierBadge(c.tier)}<div>${esc(c.effect)}</div><div class="meta">Unlock: ${esc(c.unlock)}</div></td><td><span class="code" style="font-size:17px;letter-spacing:.08em">${esc(c.input)}</span></td></tr>`).join('\n');
    return `<h3>${esc(cat)} (${codes.cheats.filter(c => c.category === cat).length})</h3>\n<table><tr><th>Cheat</th><th>D-pad input</th></tr>${rows}</table>`;
  }).join('\n');
  const cheatSources = (codes.cheatsSources || []).map(s => `<p>Source: <a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> — ${esc(s.author)}</p>`).join('\n');
  const body = `<p>${esc(codes.intro)} Checked ${esc(codes.checked)}.</p>
<h2>Safe &amp; door codes</h2>
<p class="meta">Codes are hidden behind a reveal so a glance at this page doesn't spoil a puzzle you wanted to solve. Confirmed = two or more independent guides agree digit for digit. Reported = one source so far. Disputed = guides print different numbers; both are shown.</p>
<table><tr><th>Code for</th><th>Code</th></tr>${codeRows}</table>
<h2>Cheat codes — all 61, milestone-gated</h2>
<p>${esc(codes.cheatsIntro)}</p>
${cheatSections}
${cheatSources}
<h2>Key items — the tools that open the game</h2>
<table><tr><th>Item</th><th>Unlocks</th></tr>${itemRows}</table>`;
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'GTA 6 safe codes, door codes and cheat codes', itemListElement: [...codes.codes.map(c => c.name), ...codes.cheats.map(c => c.name)].map((n, j) => ({ '@type': 'ListItem', position: j + 1, name: n })) };
  await out('codes/index.html', page({ title: 'GTA 6 Codes, Safe Codes & All 61 Cheat Codes — Tiered & Sourced | Leonida Fieldnotes', desc: 'Every fixed GTA 6 safe and door code with click-to-reveal and confidence tiers, plus all 61 milestone-gated cheat codes with unlock requirements and input tiers — and the key items with their unlock missions.', path: 'codes/index.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Keys & codes', h1: 'GTA 6 codes — safe codes, door codes & all 61 cheats', body, ld }));
}
console.log('Phase 1 static pages built.');
