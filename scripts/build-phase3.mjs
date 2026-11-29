// Phase 3 static pages: category index pages, per-mission pages, trophy roadmap,
// patch tracker, changelog. Run AFTER build-phase1.mjs and build-phase2.mjs
// (phase 2 regenerates the sitemap; this script appends its URLs to it).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { page, tierBadge, esc } from './page-template.mjs';

const root = new URL('../', import.meta.url);
const read = async p => JSON.parse(await readFile(new URL('dist/data/' + p, root), 'utf8'));
const community = await read('community.json');
const guides = await read('guides.json');
const missions = await read('missions.json');
const missables = await read('missables.json');
const TODAY = '2026-11-28';
const out = async (rel, html) => { await writeFile(new URL('dist/' + rel, root), html); console.log('built', rel); };
const newUrls = [];
const SITE = 'https://gtavi.nexteleven.dev';

/* ================= categories ================= */
const CAT_LABEL = {
  landmark: 'Landmarks', leisure: 'Leisure & nightlife', natural: 'Nature & coast', retail: 'Retail',
  restaurant: 'Food & drink', residential: 'Residential', industrial: 'Industrial', public: 'Public places',
  office: 'Offices', government: 'Government & civic', hotel: 'Hotels & motels', utilities: 'Utilities',
  transportation: 'Transport', collectible: 'Collectibles', service: 'Services', garage: 'Garages',
  region: 'Regions', easter: 'Easter eggs', hidden: 'Hidden locations', money: 'Money', vehicle: 'Vehicles',
  agriculture: 'Farms & agriculture',
};
const CAT_BLURB = {
  collectible: 'The collectible layer: trading cards, flamingos and the other tracked sets. Completion thresholds are lower than the totals in the world — the roadmap spells out exactly how many of each you actually need.',
  garage: 'Garages on the map, pinned from the community dataset. The eight purchasable garages ($160,000 total across all eight) are covered in the money guides.',
  service: 'Working services — the places that fix, sell, register and store. Pay ’n’ Spray locations are tracked on the robbery hub, where the located count is stated honestly.',
  vehicle: 'Vehicle spots and the field guides behind the 277-vehicle bestiary (200 needed for the 100% counter).',
  money: 'Money spots and the field guides for earning — robberies, fences, car resale and the chapter money gates.',
  easter: 'Easter eggs pinned from the community dataset, plus the full field-guide list below.',
  hidden: 'Hidden locations pinned from the community dataset, plus the full field-guide list below.',
  region: 'The regions of Leonida — start here for the shape of the map, then drop into a category.',
};
const GUIDE_TO_CAT = { 'easter-egg': 'easter', 'hidden-location': 'hidden', vehicle: 'vehicle', garage: 'garage', money: 'money', collectible: 'collectible', service: 'service', region: 'region' };

await mkdir(new URL('dist/categories', root), { recursive: true });
const cats = [...new Set([...community.locations.map(p => p.category), ...guides.entries.map(g => GUIDE_TO_CAT[g.category] || g.category)])].sort();
for (const cat of cats) {
  const pins = community.locations.filter(p => p.category === cat);
  const catGuides = guides.entries.filter(g => (GUIDE_TO_CAT[g.category] || g.category) === cat);
  const byRegion = new Map();
  for (const p of pins) { const r = p.region || 'Leonida'; if (!byRegion.has(r)) byRegion.set(r, []); byRegion.get(r).push(p); }
  const regionSections = [...byRegion.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([region, list]) =>
    `<h3>${esc(region)} — ${list.length}</h3>\n<ul>${list.sort((a, b) => a.name.localeCompare(b.name)).map(p => `<li><a href="../#place=${esc(p.id)}">${esc(p.name)}</a></li>`).join('')}</ul>`).join('\n');
  const guideSection = catGuides.length ? `<h2>Field guides — ${catGuides.length}</h2>
<p>Written guides in this category. A guide is pinned on the map only when it carries reliable coordinates; the rest are read here, never guessed onto the map.</p>
<ul>${catGuides.map(g => `<li><a href="../guides/${esc(g.id)}.html">${esc(g.name)}</a> <span class="badge">${esc(({official: 'Official', confirmed: 'Confirmed by multiple guides', 'creator-reported': 'Creator-reported'})[g.confidence] || g.confidence)}</span></li>`).join('')}</ul>` : '';
  const body = `<p>${esc(CAT_BLURB[cat] || 'Every pinned place in this category, grouped by area. Tap any name to open it on the interactive map; tick places off in the map notebook as you find them.')}</p>
<p>${pins.length ? `<strong>${pins.length} pinned places</strong>` : '<strong>No community pins in this category</strong> — it lives in the field guides below'}${catGuides.length ? ` · <strong>${catGuides.length} field guides</strong>` : ''} · <a href="../">Open the map</a> · <a href="../changelog/">What changed and when</a></p>
${guideSection}
${pins.length ? `<h2>Pinned places by area</h2>
${regionSections}` : ''}
<p class="meta">Place data: GTADB.ORG community dataset (CC BY 4.0) and the Fieldnotes community file, refreshed daily. Counts on this page are the count at the last build — the map itself always shows the live number. Checked ${TODAY}.</p>`;
  const label = CAT_LABEL[cat] || cat;
  await out(`categories/${cat}.html`, page({
    title: `GTA 6 ${label} — All Locations on the Map | Leonida Fieldnotes`,
    desc: `Every ${label.toLowerCase()} location pinned on the GTA 6 Leonida map (${pins.length} places), grouped by area, with field guides and a working found-tracker.`,
    path: `categories/${cat}.html`, prefix: '../', eyebrow: 'Leonida Fieldnotes · Categories', h1: `GTA 6 ${label.toLowerCase()} — ${pins.length} places on the map`, body,
  }));
  newUrls.push(`${SITE}/categories/${cat}.html`);
}

/* ================= per-mission pages ================= */
const chName = ch => ch.order === 0 ? ch.name : ch.name + ': ' + ch.title;
const byChapter = new Map(missions.chapters.map(ch => [ch.id, missions.missions.filter(m => m.chapter === ch.id)]));
const missByMission = new Map();
const pushMiss = (mid, bucket, item) => {
  if (!missByMission.has(mid)) missByMission.set(mid, { closes: [], inside: [] });
  const e = missByMission.get(mid);
  if (!e[bucket].some(x => x.id === item.id)) e[bucket].push(item);
};
for (const it of missables.items) {
  const named = (it.chapter.split('·')[1] || '').trim();
  if (named) {
    const m = missions.missions.find(x => x.name.toLowerCase() === named.toLowerCase());
    if (m) pushMiss(m.id, 'inside', it);
  }
  const dl = it.deadline.toLowerCase();
  for (const m of missions.missions) if (dl.includes(m.name.toLowerCase())) pushMiss(m.id, 'closes', it);
}
const HAS_WALKTHROUGH = { 'chapter-1': 1, 'chapter-2': 2 };
for (const ch of missions.chapters) {
  const list = byChapter.get(ch.id);
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    const prev = list[i - 1], next = list[i + 1];
    const badges = [
      m.kind === 'optional' ? '<span class="badge">Optional</span>' : '',
      m.character ? `<span class="badge">Play as ${esc(m.character)}</span>` : '',
      m.ponr ? '<span class="badge disputed">Point of no return</span>' : '',
      tierBadge(m.tier),
    ].join(' ');
    const facts = [
      m.reward ? `<tr><th>Reward</th><td>${esc(m.reward)}</td></tr>` : '',
      m.unlocks ? m.unlocks.map(u => `<tr><th>Unlocks</th><td>${esc(u)}</td></tr>`).join('') : '',
      m.ponr ? `<tr><th>Point of no return</th><td>Yes — this mission is a point of no return. Finish the missables tied to it first; content listed in the missables centre closes when it completes.</td></tr>` : '',
    ].join('');
    const brief = m.note
      ? `<h2>What happens — spoiler-gated</h2>
<details class="mission-brief"><summary>Reveal the sourced brief for ${esc(m.name)}</summary><p>${esc(m.note)}</p></details>`
      : `<h2>Walkthrough status</h2>
<p>We don't yet hold a sourced step-by-step for this mission, so this page carries the verified facts we do hold — and says so plainly. Steps are published only when they come from a sourced walkthrough; they are never invented to fill a page. ${HAS_WALKTHROUGH[ch.id] ? `This chapter has a full walkthrough: <a href="../missions/${ch.id}-walkthrough.html">Chapter ${HAS_WALKTHROUGH[ch.id]} walkthrough</a>.` : 'A full walkthrough for this chapter is in progress.'}</p>`;
    const wt = HAS_WALKTHROUGH[ch.id] ? `<p><strong>Step-by-step:</strong> ${esc(m.name)} is covered in the <a href="../missions/${ch.id}-walkthrough.html">Chapter ${HAS_WALKTHROUGH[ch.id]} walkthrough</a> — the full route through the chapter in order.</p>` : '';
    const miss = missByMission.get(m.id);
    const missSection = miss ? `<h2>Missables tied to this mission</h2>
${miss.inside.length ? `<h3>Inside this mission</h3><ul>${miss.inside.map(it => `<li><strong>${esc(it.title)}</strong> — ${esc(it.detail)} <span class="meta">Deadline: ${esc(it.deadline)}.</span></li>`).join('')}</ul>` : ''}
${miss.closes.length ? `<h3>Closes when this mission completes</h3><ul>${miss.closes.map(it => `<li><strong>${esc(it.title)}</strong> — ${esc(it.detail)} <span class="meta">Deadline: ${esc(it.deadline)}.</span></li>`).join('')}</ul>` : ''}
<p>Full list: <a href="../missables/">the missables centre</a>.</p>` : '';
    const nextBits = [
      next ? `<a class="card" href="../missions/${next.id}.html"><b>Next mission: ${esc(next.name)}</b><span>${esc(chName(ch))} — what it unlocks, what it pays, what closes.</span></a>` : '',
      prev ? `<a class="card" href="../missions/${prev.id}.html"><b>Previous: ${esc(prev.name)}</b><span>${esc(chName(ch))}.</span></a>` : '',
      `<a class="card" href="../missables/"><b>Before you move on — missables</b><span>Everything that closes forever, with deadlines. Check before any point of no return.</span></a>`,
      `<a class="card" href="../guides/trophy-roadmap.html"><b>Trophy roadmap</b><span>Where this mission sits in the one-playthrough platinum plan.</span></a>`,
    ].join('\n');
    const body = `<p class="meta">${esc(chName(ch))} · Mission ${m.order} of ${list.length} in this chapter · <a href="../missions/${ch.id}.html">All of ${esc(chName(ch))}</a> · <a href="../missions/index.html">All missions</a></p>
<p>${badges}</p>
${brief}
${facts ? `<h2>The facts</h2><table>${facts}</table>` : ''}
${wt}
${missSection}
<h2>Things to do next</h2>
<div class="grid">
${nextBits}
</div>
<h2>Sources</h2>
${missions.sources.map(s => `<p>Source: <a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> — ${esc(s.author)}.</p>`).join('\n')}
<p class="meta">Mission data checked ${esc(missions.checked)}. This page was generated from that checked dataset; where a fact carries a tier badge, the badge is the confidence we hold in it.</p>`;
    const ld = {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: `${m.name} — GTA 6 mission guide`,
      author: { '@type': 'Person', name: 'Baxter McDonnell' },
      publisher: { '@type': 'Organization', name: 'NextEleven' },
      datePublished: TODAY, dateModified: TODAY,
      mainEntityOfPage: `${SITE}/missions/${m.id}.html`,
    };
    await out(`missions/${m.id}.html`, page({
      title: `${m.name} — GTA 6 Mission Guide (${chName(ch)}) | Leonida Fieldnotes`,
      desc: `${m.name} in GTA 6 — ${chName(ch)}. ${m.reward ? 'Reward: ' + m.reward + '. ' : ''}${m.unlocks ? 'Unlocks: ' + m.unlocks.join('; ') + '. ' : ''}Missables, points of no return and what to do next — sourced and tier-labelled.`,
      path: `missions/${m.id}.html`, prefix: '../', eyebrow: 'Leonida Fieldnotes · Mission guide', h1: `${esc(m.name)} — GTA 6 mission guide`, body, ld,
    }));
    newUrls.push(`${SITE}/missions/${m.id}.html`);
  }
}

/* ================= trophy roadmap ================= */
{
  const body = `<p><strong>Quick answer:</strong> 55 trophies (1 Platinum, 2 Gold, 6 Silver, 46 Bronze), estimated difficulty 4/10, roughly 200 hours, zero online trophies, and one playthrough is enough — with one trophy whose missable status is <strong>disputed</strong> between the major guides, flagged in its phase below rather than smoothed over.</p>
<table>
<tr><th>Estimated difficulty</th><td>4/10</td></tr>
<tr><th>Approximate time to platinum</th><td>~200 hours (150–250)</td></tr>
<tr><th>Total trophies</th><td>55 — 1 Platinum · 2 Gold · 6 Silver · 46 Bronze</td></tr>
<tr><th>Online trophies</th><td>0</td></tr>
<tr><th>Missable trophies</th><td>None confirmed — one disputed (Positive Mental Attitude, see Phase 1)</td></tr>
<tr><th>Glitched trophies</th><td>0 reported</td></tr>
<tr><th>Does difficulty affect trophies?</th><td>No — the game has no difficulty settings</td></tr>
<tr><th>Hardest trophy</th><td>A Long Road — reach 100% completion (the story itself is covered by the chapter-completion trophies)</td></tr>
<tr><th>Minimum playthroughs</th><td>1</td></tr>
<tr><th>Release date</th><td>19 November 2026 (PS5 / Xbox Series)</td></tr>
</table>
<p class="meta">Header figures are the consensus of the published trophy guides cited at the bottom of this page, checked ${TODAY}. Where they disagree, this page says so instead of picking a winner.</p>
<h2>Phase 1 — Story first (Prologue to Chapter 5, ~60–80 hours)</h2>
<p>Play the story start to finish before grinding anything. GTA VI has no mission replay, so the habits matter more than the route: keep a save at every chapter start and before both points of no return (<a href="../missions/mission-tourist-trap.html">Tourist Trap</a> in Chapter 1, <a href="../missions/mission-checking-out.html">Checking Out</a> in Chapter 2) — the game gives you 15 manual save slots, and the <a href="../missables/">missables centre</a> lists everything that closes. Do hourglass (timed-availability) side missions when they appear. The reassurance from every trophy guide: <strong>missables do not block trophies or 100%</strong> — they close content, not the platinum.</p>
<div class="card"><b>⚠ Disputed: Positive Mental Attitude (Lucia's balcony meditation)</b><span>KeenGamer flags this trophy as <em>potentially missable</em> — the balcony meditation is only offered during Chapter 1. PowerPyx's updated roadmap now counts <em>zero</em> missable trophies and states the Chapter 1 meditation has been confirmed <em>not</em> needed for this trophy (only 15 of 18 meditations are needed for 100%); CheckpointGuides and The Games Wiki still call the question not settled. Status on this site: <strong>DISPUTED</strong>. The safe play costs two minutes: meditate on the balcony during Chapter 1. We're settling the question in-game and will update this page with the result either way.</span></div>
<h2>Phase 2 — The challenges (Chapters done, ~40–60 hours)</h2>
<p>GTA VI has no gold medals and no hidden mission objectives. In their place: <strong>80 Challenges, of which 70 count toward 100%</strong> — including the range and race medals — plus the Criminal Profile and the relationship choices between Jason and Lucia. Work the challenge list from the in-game tracker; the map's notebook mirrors the same found/total counts per category.</p>
<h2>Phase 3 — The collection tail (~50–80 hours)</h2>
<p>The long tail is collectibles, and the mercy is that <strong>thresholds are lower than totals</strong> — you never need every last one:</p>
<table>
<tr><th>Set</th><th>In the world</th><th>Needed for 100%</th><th>Map</th></tr>
<tr><td>Trading cards</td><td>480 (18 sets)</td><td>15 complete sets</td><td><a href="../categories/collectible.html">Collectibles</a></td></tr>
<tr><td>Flamingos</td><td>125</td><td>100</td><td><a href="../categories/collectible.html">Collectibles</a></td></tr>
<tr><td>WAiNK locations scanned</td><td>108</td><td>100</td><td><a href="../categories/landmark.html">Landmarks</a></td></tr>
<tr><td>Stunts (all types)</td><td>397 — 130 stunt jumps, 202 under-bridge flights, 40 knife flights, 25 base jumps</td><td>300, any mix</td><td><a href="../categories/landmark.html">Landmarks</a></td></tr>
<tr><td>Animals photographed</td><td>255</td><td>100</td><td><a href="../categories/natural.html">Nature &amp; coast</a></td></tr>
<tr><td>Vehicles discovered (WAiNK scans)</td><td>277 base models in the bestiary</td><td>200</td><td><a href="../categories/vehicle.html">Vehicles</a></td></tr>
</table>
<p>One warning that belongs in this phase: two trading cards inside the Starlet Motel in Port Gellhorn become unreachable after Chapter 2's Checking Out — the only collectibles with a hard deadline. They're on the <a href="../missables/">missables list</a>.</p>
<h2>Timer-savers</h2>
<ul>
<li><strong>Family Savings first.</strong> Fill the $5,000 Family Savings account during Chapter 1 — it's the one pot Tourist Trap can't wipe, and the habit carries the whole money game.</li>
<li><strong>Sell scanned cars as you go.</strong> From mid-Chapter 3, Pay ’n’ Spray buys standard-tracker cars (~$2,500–$4,000, cap 3 per 24 hours) — steady income that also works the vehicle counts. Full system: <a href="../robbery/">the robbery hub</a>.</li>
<li><strong>Buy the eight garages when cash allows</strong> ($160,000 total) rather than in an endgame lump — storage you own early is time you don't re-drive later.</li>
<li><strong>Save slots are a strategy.</strong> 15 manual slots: chapter starts, chapter ends, and before every point of no return. A second playthrough is the only failure mode this roadmap is built to avoid.</li>
</ul>
<h2>Sources</h2>
<p>Source: <a href="https://www.powerpyx.com/gta-6-grand-theft-auto-vI-trophy-guide-roadmap/" rel="noopener">GTA 6 Trophy Guide and Roadmap</a> — PowerPyx.</p>
<p>Source: <a href="https://www.keengamer.com/articles/features/gta-6-trophy-guide-roadmap-all-55-trophies-and-how-to-unlock-them/" rel="noopener">GTA 6 Trophy Guide &amp; Roadmap: All 55 Trophies and How to Unlock Them</a> — KeenGamer.</p>
<p>Source: <a href="https://nerdsnack.com/gta-6-trophies/" rel="noopener">GTA 6 Trophy List — All 55 Trophies</a> — NerdSnack.</p>
<p>Trophy and challenge synthesis also cross-checked against GameMapa's trophy guide coverage. Checked ${TODAY}.</p>
<p class="meta">Source-check, 2026-11-28: four figures on this page were re-verified against PowerPyx and at least one independent guide each — A Long Road (100% completion, not the story), WAiNK (100 locations, separate from vehicle scans), stunts (397 total, of which 130 are stunt jumps) and vehicles (200 discovered by scanning, not owned). Full verdicts: research/trophy-source-check-2026-11-28.md in the project repo.</p>`;
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: 'GTA 6 Trophy Guide & Roadmap', author: { '@type': 'Person', name: 'Baxter McDonnell' }, publisher: { '@type': 'Organization', name: 'NextEleven' }, datePublished: TODAY, dateModified: TODAY, mainEntityOfPage: `${SITE}/guides/trophy-roadmap.html` };
  await out('guides/trophy-roadmap.html', page({
    title: 'GTA 6 Trophy Guide & Roadmap — 55 Trophies, 4/10, ~200 Hours | Leonida Fieldnotes',
    desc: 'The GTA 6 trophy roadmap: 55 trophies, difficulty 4/10, ~200 hours, one playthrough, zero online trophies — three phases, timer-savers, and the one disputed missable trophy flagged honestly.',
    path: 'guides/trophy-roadmap.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Trophy roadmap', h1: 'GTA 6 trophy roadmap — the road to platinum', body, ld,
  }));
  newUrls.push(`${SITE}/guides/trophy-roadmap.html`);
}

/* ================= patch tracker ================= */
await mkdir(new URL('dist/updates', root), { recursive: true });
{
  const fixes = [
    'Crash fixes across the game',
    'A stuck weather state that could persist',
    'Autosave problems',
    'Story phone calls not triggering when they should',
    'A Wanted Level that could not be lost',
    'The gym deadlift bar placement',
    'The partner loot-bag handover',
  ];
  const body = `<p><strong>Quick answer: the current version is 01.002.002 (23 November 2026)</strong> — the first update with official patch notes. Three updates have shipped since the pre-launch build; the two before it came with no notes at all, and this page keeps that absence visible rather than filling it with guesses.</p>
<p class="meta">Last checked ${TODAY} against Rockstar Support's “Grand Theft Auto VI Launch Updates” article, the Rockstar Newswire, GuideDistrict's updates page, RockstarSpy's patch-notes tracker, Hudwire and GameMapa. Every claim below carries its status.</p>
<h2>Version table</h2>
<table>
<tr><th>Version</th><th>Date</th><th>Official notes?</th><th>What we know</th></tr>
<tr><td><strong>01.002.002</strong></td><td>23 Nov 2026</td><td>Yes — Rockstar Support</td><td>7 fixes, listed below. On Xbox the same update shows as version <strong>1.0.2.2</strong> (reported by multiple patch trackers). Download size is <em>reported</em>, not published: ~604 MB on PS5, ~1.2–1.6 GB on Xbox (outlet-reported).</td></tr>
<tr><td><strong>01.002.001</strong></td><td>16 Nov 2026</td><td>No</td><td>The day-one update. No official notes were ever published; any content claim about it is unverified.</td></tr>
<tr><td><strong>01.002.000</strong></td><td>13 Nov 2026</td><td>No</td><td>The pre-launch preload build.</td></tr>
</table>
<h2>01.002.002 — the fixes (official)</h2>
<p>Each item below is <strong>official</strong> — stated in Rockstar Support's launch-updates article:</p>
<ul>${fixes.map(f => `<li>${esc(f)} <span class="badge">Official</span></li>`).join('')}</ul>
<h2>What the patches did NOT fix</h2>
<ul>
<li><strong>The Apollo Aggregates Red Barn money glitch still worked after 01.002.002</strong> <span class="badge">Reported</span> — the loot-respawn loop at the Apollo Aggregates warehouse (the red barn east/north-east of Hamlet, South Vice-Dale County): loot the cocaine bundles and cash bag, load them into your car's trunk, manual-save and reload, and the barn's loot respawns while the trunk stays full. Multiple outlets (Vice, Insider Gaming, Notebookcheck, ComicBook, GTA BOOM among them) report player tests on the patched game on both consoles — that upgrades this from the single-source chain we first carried, but Rockstar has never commented, so it stays <em>reported</em>, and it can close without warning.</li>
<li><strong>The Chapter 3 Missing Persons softlock is still broken</strong> <span class="badge">Reported</span> — finishing the Kelly County Missing Persons case early in Chapter 3 can force a switch to Lucia with Jason permanently greyed out on the switch wheel and no story mission available. Polygon, Game Rant, GAMINGbible and the GTA6Bugs tracker all report it surviving 01.002.002 (the patch fixed story phone calls, not this). Player-reported workaround: load a manual save from before the final Missing Persons warehouse meeting in Port Gellhorn, play Dealer's Choice as Jason first, and finish Missing Persons only once you can switch freely. Avoid it the same way: don't finish Missing Persons until free switching unlocks.</li>
<li><strong>The game remains locked at 30 FPS</strong> — no performance mode or graphics change has been reported by any source we track, in any update so far; patch trackers state the 30 FPS lock explicitly for PS5, PS5 Pro and Xbox Series X|S.</li>
<li><strong>The two note-less updates remain unexplained</strong> — whatever 01.002.001 changed on day one is still officially undocumented.</li>
</ul>
<h2>Still unknown</h2>
<ul>
<li>When the next update lands, and whether Rockstar keeps publishing notes now that it has started. As of this page's last check (28 Nov 2026), Rockstar had published <strong>no follow-up patch and no acknowledgment of one</strong>: its Launch Updates page still listed only the 23 Nov update, and a widely shared claim of a 25 Nov performance patch was checked against the official record and found to be fake. A single-source report (an X post by Nima, relayed by one outlet) says another update with several fixes is in the works — <em>reported, single-source</em>, no date.</li>
<li>Whether any fix touched robbery payouts, spawn rates or the Heat system — no source reports one, and absence of a report is not proof of absence.</li>
</ul>
<h2>Check your own version</h2>
<p>On PS5: highlight the game on the home screen, press Options, then Information — the version is listed there. On Xbox: My games &amp; apps → see all → highlight GTA VI → Manage game and add-ons — the version shows on the file info panel. If you're not on 01.002.002, you're behind the notes on this page.</p>
<h2>Sources</h2>
<p>Source: <a href="https://guidedistrict.com/gta-6/updates" rel="noopener">GTA 6 Updates &amp; Patch Notes</a> — GuideDistrict.</p>
<p>Source: <a href="https://rockstarspy.com/news/gta-6-patch-notes-every-update-explained/" rel="noopener">GTA 6 Patch Notes: Every Update Explained</a> — RockstarSpy.</p>
<p>Official notes: Rockstar Support, “Grand Theft Auto VI Launch Updates” article; announcements via the Rockstar Newswire. Size figures and the unpatched-glitch status are outlet-reported (Hudwire, GameMapa and the patch trackers above) and labelled as such where used.</p>
<p>Source: <a href="https://www.gtasixclub.com/wiki/87-does-the-gta-6-money-glitch-still-work-after-update-1-002-002" rel="noopener">Does the GTA 6 Money Glitch Still Work After Update 1.002.002?</a> — GTASixClub (Apollo Aggregates Red Barn, Xbox 1.0.2.2).</p>
<p>Source: <a href="https://hudwire.com/gta-6-missing-persons-softlock/" rel="noopener">GTA 6 Missing Persons Softlock: Jason Greyed Out Fix</a> — Hudwire (Chapter 3 softlock status, checked 26 Nov 2026).</p>
<p>Source: <a href="https://leonidawaypoint.com/news/gta-6-fake-november-25-patch" rel="noopener">The November 25 Performance Patch Was Fake</a> — Leonida Waypoint (no follow-up patch on the official record).</p>`;
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: 'GTA 6 Patch Tracker — Every Update Since Launch', author: { '@type': 'Person', name: 'Baxter McDonnell' }, publisher: { '@type': 'Organization', name: 'NextEleven' }, datePublished: TODAY, dateModified: TODAY, mainEntityOfPage: `${SITE}/updates/` };
  await out('updates/index.html', page({
    title: 'GTA 6 Patch Tracker — 01.002.002 Notes, What Was Fixed & What Wasn\u2019t | Leonida Fieldnotes',
    desc: 'Every GTA 6 update since launch: version 01.002.002 (23 Nov) with its 7 official fixes, the two note-less updates before it, what the patches did NOT fix, and per-claim status labels.',
    path: 'updates/index.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Patch tracker', h1: 'GTA 6 patch tracker — every update, labelled', body, ld,
  }));
  newUrls.push(`${SITE}/updates/`);
}

/* ================= changelog ================= */
await mkdir(new URL('dist/changelog', root), { recursive: true });
{
  const body = `<p>What changed on this site, what was verified, and when — maintained by <strong>Baxter McDonnell · NextEleven</strong>. Feature changes are recorded here; the underlying community place data also refreshes daily from GTADB, so pin counts move between the entries below (the map always shows the live number). Every guide page carries its own last-checked date from its data file — there is no single blanket “checked” stamp.</p>
<h2>28 November 2026 — Desk pass: codes, cheats, trophy fixes, patch tracker</h2>
<ul>
<li><strong>Codes rebuilt:</strong> the safe &amp; door code list grew from 7 entries to 49 tiered entries (34 confirmed across two or more guides, 12 reported single-source, 3 disputed with both numbers shown), now behind click-to-reveal, and all <strong>61 milestone-gated cheat codes</strong> were added with unlock requirements — 21 inputs at the confirmed tier, 40 at reported.</li>
<li><strong>Trophy roadmap corrected</strong> after a source-check against PowerPyx and independent guides: A Long Road is the 100% completion trophy (not the story), WAiNK's 100 is locations (separate from the 200 vehicle scans), the 397 stunts are only 130 stunt jumps, and the 200 vehicles are discovered by scanning, not owned.</li>
<li><strong>Patch tracker:</strong> Xbox build label 1.0.2.2 added; the unpatched exploit is now named (Apollo Aggregates Red Barn) with its multi-outlet status; the Chapter 3 Missing Persons softlock and the 30 FPS lock are recorded; and the page states plainly that no follow-up patch had been announced as of 28 Nov.</li>
<li><strong>Missables:</strong> the autosave warning now reflects 01.002.002's official autosave fix; the permanent Irredeemable Criminal Profile and Jason-only Pilot Pete chain were added.</li>
<li><strong>Mission pages:</strong> a raw "true" in the point-of-no-return fact row was replaced with plain language on the two affected pages.</li>
</ul>
<h2>28 November 2026 — Phase 3</h2>
<ul>
<li><strong>Category rail in the app:</strong> grouped categories with found/total counts inside the rail, “Only” isolate per group, Hide found, a 100%-only filter, Next unticked, and search that jumps straight to a place.</li>
<li><strong>Category pages:</strong> a server-rendered page per map category — every pinned place grouped by area, plus its field guides.</li>
<li><strong>A page for every mission:</strong> all 96 story missions now have their own page — spoiler-gated brief where one is sourced, rewards, unlocks, tied missables, and what to do next. Steps are only published where a sourced walkthrough exists.</li>
<li><strong>Trophy roadmap</strong> and <strong>patch tracker</strong> pages, in the genre's standard formats, with disputed and unpatched items labelled rather than smoothed over.</li>
<li><strong>Notebook safety:</strong> exports are now a checksummed v2 format (v1 backups still import), imports merge and never overwrite, the app keeps rolling local backups, and progress transfers between devices by link or QR code. Our promise, in writing: <em>place and mission IDs are permanent — an update will never break a tick you've made.</em></li>
<li><strong>Robbery locations, honestly:</strong> the located subsets we actually hold (2 of 20 jewellery stores, 5 of 15 pawn shops, 7 fence-tagged records, 2 of 19 Pay ’n’ Sprays) are published with “located X of N” labels. The rest are stated as not yet located — no invented pins.</li>
<li><strong>Verified-core map:</strong> the map now opens on a curated core layer with the community bulk dataset one toggle away.</li>
</ul>
<h2>28 November 2026 — Phase 2</h2>
<ul>
<li>Chapter 1 and Chapter 2 step-by-step walkthrough pages, built from first-hand route notes.</li>
<li>Answer pages: how many missions, how long to beat, how to make money fast; a featured-vehicles guide and a secrets index.</li>
<li>One nine-item menu, identical on the app and every page; a mission picker (chapter tabs + name filter) on the hub and in the app's story dialog.</li>
<li>SEO foundation: unique titles and descriptions, honest structured data, a full sitemap.</li>
</ul>
<h2>28 November 2026 — Phase 1</h2>
<ul>
<li>The mission database: 96 missions (91 mandatory + 5 optional) with unlocks, rewards and points of no return.</li>
<li>The missables centre, the robbery layer (9 target types), and the keys &amp; codes index.</li>
</ul>
<h2>26 November 2026 — v2 launch</h2>
<ul>
<li>Leonida Fieldnotes v2 goes live: WebGL map with three basemaps, 4,716 community locations, 2,117 in-game photos and 1,347 real-life photos, 167 sourced field guides, and the on-device notebook. v1 retired the same day.</li>
</ul>
<p class="meta">Data sources and confidence tiers are stated on the pages themselves. If you find an error, the fastest fix is the source data — GTADB for places, the cited guide for facts.</p>`;
  await out('changelog/index.html', page({
    title: 'Changelog — What Changed & What Was Verified | Leonida Fieldnotes',
    desc: 'The Leonida Fieldnotes changelog: every feature release with dates, what was verified, and the site\u2019s notebook permanence promise — by Baxter McDonnell, NextEleven.',
    path: 'changelog/index.html', prefix: '../', eyebrow: 'Leonida Fieldnotes · Changelog', h1: 'Changelog — what changed, what was verified', body,
  }));
  newUrls.push(`${SITE}/changelog/`);
}

/* ================= sitemap ================= */
{
  const smPath = new URL('dist/sitemap.xml', root);
  const sm = await readFile(smPath, 'utf8');
  const fresh = newUrls.filter(u => !sm.includes(`<loc>${u}</loc>`));
  const block = fresh.map(u => `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n');
  await writeFile(smPath, sm.replace('</urlset>', block + '\n</urlset>'));
  console.log('sitemap: added', fresh.length, 'urls; total', (sm.match(/<url>/g) || []).length + fresh.length);
}
console.log('Phase 3 static pages built:', newUrls.length);
