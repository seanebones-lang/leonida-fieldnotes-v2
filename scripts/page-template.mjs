/* Shared static-page template for Leonida Fieldnotes guide pages.
   Used by build-phase1.mjs and build-phase2.mjs so every inner page carries
   the SAME main menu (Sean's order, 2026-11-28: one consistent menu on the
   homepage, the app and every inner page). */
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const STYLE = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#150a22;color:#fdf4ff;font:16px/1.55 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:28px 18px 56px}a{color:#67e8f9}header.site{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:22px;flex-wrap:wrap}.brand{font-weight:800;letter-spacing:.04em;color:#e8e4da;text-decoration:none}.brand i{color:#ff7ad9;font-style:normal}nav a{margin-left:14px;font-size:14px}nav.main-menu{display:flex;flex-wrap:wrap;gap:2px 0}.eyebrow{font-size:12px;letter-spacing:.14em;color:#ffb25e;text-transform:uppercase}h1{font-size:30px;line-height:1.15;margin:6px 0 10px}h2{font-size:20px;margin:28px 0 8px}.meta{color:#c9b3e0;font-size:14px}.card{display:block;background:#1e0f36;border:1px solid #3a2260;border-radius:12px;padding:14px 16px;margin:10px 0;text-decoration:none;color:#fdf4ff}.card b{display:block;font-size:17px}.card span{color:#c9b3e0;font-size:14px}details{background:#1e0f36;border:1px solid #3a2260;border-radius:12px;padding:12px 16px;margin:16px 0}summary{cursor:pointer;font-weight:700}.badge{display:inline-block;border:1px solid #ffb25e;color:#ffb25e;border-radius:999px;padding:1px 9px;font-size:12px;margin-right:6px}.badge.confirmed{background:#ffb25e;color:#33092b;font-weight:700}.badge.disputed{border-color:#fda4af;color:#fda4af}.badge.single{border-color:#a78bfa;color:#c4b5fd}footer{margin-top:40px;border-top:1px solid #3a2260;padding-top:16px;color:#c9b3e0;font-size:13px}.cta{display:inline-block;background:linear-gradient(100deg,#ff7ad9,#ffb25e);color:#33092b;font-weight:700;border-radius:10px;padding:10px 16px;text-decoration:none;margin:14px 0}ul,ol{padding-left:20px}li{margin:5px 0}table{border-collapse:collapse;width:100%;margin:12px 0}th,td{border:1px solid #3a2260;padding:8px 10px;text-align:left;font-size:14.5px;vertical-align:top}th{background:#1e0f36}.code{font-size:24px;font-weight:700;letter-spacing:.16em}.answer{background:#241145;border:1px solid #ffb25e;border-radius:12px;padding:14px 18px;margin:16px 0}.answer p{margin:4px 0}.warn{background:#2a0f1e;border:1px solid #fda4af;border-radius:12px;padding:14px 18px;margin:16px 0}.warn b{color:#fda4af}.prep{background:#1e0f36;border:1px solid #3a2260;border-left:4px solid #67e8f9;border-radius:12px;padding:12px 18px;margin:16px 0}.gate{background:#241145;border:1px solid #ffb25e;border-radius:12px;padding:12px 18px;margin:16px 0}.picker-tabs{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}.picker-tab{font-size:13.5px;border:1px solid #452a6e;background:#211136;color:#d3bfee;border-radius:7px;padding:8px 12px;cursor:pointer}.picker-tab.active{background:linear-gradient(120deg,#5b21b6,#9d2460);color:#ffe9f8;border-color:#c084fc}.picker-search{display:block;margin:10px 0}.picker-search input{width:100%;margin-top:6px;background:#1e0f36;border:1px solid #3a2260;border-radius:9px;color:#fdf4ff;padding:10px 12px;font-size:15px}.picker-list h3{margin:18px 0 6px;font-size:17px}.veh{border:1px solid #3a2260;border-radius:12px;padding:14px 16px;margin:12px 0;background:#1e0f36}.veh h3{margin:0 0 6px;font-size:18px}.statgrid{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.stat{background:#150a22;border:1px solid #3a2260;border-radius:9px;padding:6px 12px;font-size:13.5px}.stat b{display:block;font-size:16px;color:#ffe9f8}`;
export const FOOTER = `<footer><p>Leonida Fieldnotes is an independent, unofficial fan companion for Grand Theft Auto VI. It is not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. Every guide is sourced from a published report and labelled with its confidence tier; nothing here is presented as personally verified in-game, and no position is pinned without reliable coordinate evidence.</p><p>Map data © GTADB.ORG contributors, CC BY 4.0 — <a href="https://map.gtadb.org">GTA VI Landmarks Data</a>. Interactive basemaps: the Fieldnotes custom map, drawn by NextEleven · Rockstar's official printed map of Leonida (© Rockstar Games, fan use) · YANIS / gta6map community reconstruction.</p><p><a href="../privacy.html">Privacy</a> · <a href="../guides/trophy-roadmap.html">Trophy roadmap</a> · <a href="../updates/">Patch tracker</a> · <a href="../changelog/">Changelog</a> · <a href="../index.html">Open the interactive map</a></p></footer>`;
/* The one main menu — identical entries, labels and order everywhere.
   Notebook lands on the app, where the notebook lives. */
export const MENU = [
  ['index.html', 'Map'],
  ['missions/index.html', 'Missions'],
  ['robbery/index.html', 'Robbery'],
  ['missables/index.html', 'Missables'],
  ['codes/index.html', 'Codes'],
  ['secrets/index.html', 'Secrets'],
  ['guides/index.html', 'Guides'],
  ['guides/featured-vehicles.html', 'Vehicles'],
  ['index.html', 'Notebook'],
];
export const nav = prefix => `<header class="site"><a class="brand" href="${prefix}index.html">FIELDNOTES<i>.</i></a><nav class="main-menu" aria-label="Main menu">${MENU.map(([h, l]) => `<a href="${prefix}${h}">${l}</a>`).join('')}</nav></header>`;
export function page({ title, desc, path, prefix, eyebrow, h1, body, ld }) {
  const lds = ld ? (Array.isArray(ld) ? ld : [ld]).map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n') : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://gtavi.nexteleven.dev/${path}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Leonida Fieldnotes">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://gtavi.nexteleven.dev/${path}">
<meta property="og:image" content="https://gtavi.nexteleven.dev/assets/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="https://gtavi.nexteleven.dev/assets/og-image.jpg">
${lds}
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
export const tierBadge = t => t === 'confirmed' ? '<span class="badge confirmed">Confirmed</span>'
  : t === 'disputed' ? '<span class="badge disputed">Disputed</span>'
  : t === 'single-source' ? '<span class="badge single">Single source</span>'
  : '<span class="badge">Reported</span>';
