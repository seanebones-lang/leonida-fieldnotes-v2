# Leonida Fieldnotes v2 — Build Report

Built 2026-11-26. v2 is a WebGL rebuild of the v1 Leaflet app in a new repo
(`seanebones-lang/leonida-fieldnotes-v2`). **Nothing was published** — v1
stays live at gtavi.nexteleven.dev until v2 beats it in a side-by-side
check. Benchmark: State of Leonida's feature set, matched from openly
licensed sources only (GTADB CC BY 4.0, our own basemap, Rockstar poster
under fan use). No State of Leonida data, tiles or code were touched.

## Architecture

- **Engine**: MapLibre GL JS 4.7.1, vendored (`dist/vendor/maplibre-gl.js`,
  `maplibre-gl.css`, BSD-3 license bundled). No runtime CDN anywhere: the
  Noto Sans glyph ranges used by cluster-count labels are vendored too
  (`dist/vendor/glyphs/Noto Sans {Regular,Bold}/0-255.pbf`, from the
  MapLibre demo-tile font service).
- **Coordinate bridge**: the flat 32,768² canonical world rides MapLibre's
  lng/lat engine — longitude linear in worldX, latitude through the inverse
  Mercator — so MapLibre's projection reproduces the exact linear pixel
  grid the tile pyramids were rendered on. Raster tile requests at
  MapLibre zoom *z* are the same tiles v1's Leaflet grid requested at
  zoom *z* (tileSize 1024 sources). The official poster rides the same
  bridge at 1/8192 world scale; its tile folders/files were renumbered
  −2/−1/0 → 1/2/3, tile bytes untouched. Pins reach the poster through
  v1's affine+IDW warp grids, ported verbatim (`gridAt`).
- **Rendering**: one GeoJSON `places` source (GPU clustering,
  clusterMaxZoom 4, radius 46) feeding layered circle layers — cluster
  glow/bubble/count, pin glow, an invisible 17px hit layer (mobile tap
  targets), category-coloured pin discs with white core, found-state
  dimming + mint stroke. Selection lives in its own source (halo + ring)
  so it renders at any zoom even inside a cluster. The plan/trail line is
  a GPU line layer with glow underlay. Camera moves are `easeTo` /
  `fitBounds`, reduced-motion aware.
- **State**: identical to v1 — same localStorage key
  `leonida-fieldnotes:v1`, same `validateBackup` (copied verbatim,
  including the `pinOff` validation and the uiVersion migration), same
  merge-on-import semantics, same premium key and hash check
  (`dist/premium.js` is v1's file, byte-identical).
- **Layout/DOM**: v1's `index.html` with only the two vendor asset lines
  changed; v1's `styles.css` with Leaflet rules replaced by MapLibre
  equivalents and a full 21-category colour palette for list/panel
  symbols. All data strings still render via `textContent` — no
  `innerHTML` with data anywhere (MapLibre Popup uses `setDOMContent`).
- **Offline**: `scripts/prepare-offline.mjs` + `sw.template.js` carried
  from v1; the CORE list swaps Leaflet for MapLibre + the two glyph
  files. Generated cache id: `leonida-fieldnotes-82ceaeb7650a7b6c`.

## v1-parity checklist

| Feature | Status | Notes |
|---|---|---|
| Three basemaps + toggle, persisted | Ported | Layer visibility on one map; camera survives canonical↔canonical switches, refits across the official warp like v1 |
| Fieldnotes day/night tile swap | Ported | `setTiles` on the fieldnotes source |
| Night dimming on official/community | Ported (approx.) | CSS filter on the GL canvas; in v1 only tiles dimmed, in v2 pins dim with the base — visually coherent, noted as a difference |
| GPU clustering | Ported + upgraded | Native MapLibre clustering replaces v1's hand-rolled pixel-grid DOM clusters; click expands to expansion zoom |
| Category glow pins | Upgraded | GPU circles, sunset-spectrum `CAT_COLORS` match expression; v1 used DOM glyph pins |
| Pin category toggles (`pinOff`) | Ported | Same state model, Pins panel, switches, solo-tap names, sidebar chips as solo shortcuts, hidden-count badge |
| Unified fuzzy search + grouped type-ahead | Ported | Same scoring, groups (Guides/Areas/Places), keyboard navigation |
| Sidebar results list (600 cap) | Ported | Identical rendering code |
| Details panel | Ported | Same content, honest `nameKind` labelling, position-confidence line, precision notes |
| In-game + real-life photos side by side | Ported (code) | Both `photo` and `photoRl` render with CC BY 4.0 credits — **but the current dataset carries `photoRl` on 0 records** (see Open items) |
| "What's near here" | Ported | Same nearest-6 computation in world units |
| Found / favourite / notes | Ported | Same toggles, same notebook writes |
| Private pins (place on map, dialog, delete) | Ported | Placement converts through the active base incl. the official inverse warp |
| Plan list + line | Ported | GPU line replaces Leaflet polyline; same 30-stop cap |
| Trails (Easter Egg Trail, Free Car Run) | Ported | Same selection + nearest-neighbour ordering |
| Guide progress box | Ported | Identical |
| Area picker + fit | Ported | |
| `#place=<id>` deep links + copy link | Ported | |
| Backup export / import-merge / raw export / reset | Ported | `validateBackup` verbatim; import/reset now also re-sync base layers + day/night tiles in place (v1 recreated the map) |
| Storage warnings, unreadable-notebook protection | Ported | Verbatim |
| Cross-tab storage sync | Ported | Verbatim |
| Premium dialog + dashboard | Ported | `premium.js` byte-identical; same dialog DOM ids |
| Static guides/acts/tips/privacy pages | Carried over | Byte-identical files |
| Service worker offline | Ported | See Architecture |
| Hover name tooltip | Ported | MapLibre Popup replaces Leaflet tooltip |
| Keyboard-focusable map pins | **Missing** | GPU pins are not DOM-focusable (v1's Leaflet markers were). Mitigation: the results list and search give full keyboard access to every place. Accepted for the graphics leap; revisit if a11y review demands it |
| Selected pin excluded from clusters | **Different** | GPU clustering can't exclude one feature; the selection halo source draws on top of any cluster instead |

## Validation evidence

- `node --check` passes: `dist/app.js`, `dist/premium.js`, `dist/sw.js`.
- **DOM audit**: all 59 static `$('#id')` references in app.js and all 7 in
  premium.js resolve to ids present in index.html; the two dynamically
  built ids (`hide-found`, `favorites-only`) are present; every layer id
  referenced by event handlers exists in the style, and every layer's
  source exists.
- **Coordinate math** (Node, replicating app.js functions exactly):
  canonical round-trip error < 0.01 world units on sample points incl.
  corners; ML tile x/y == Leaflet-grid tile x/y for zooms 0–4 across the
  world; poster round-trip error < 0.05 px; poster tile at official zoom
  oz == ML tile at zoom oz+3 for all poster zooms.
- **Data integrity**: sha256 of all six `dist/data/*.json` files identical
  to v1 (community, guides, map-config, premium-codes, acts, tips).
- **Tiles**: all 509 JPGs hash-verified against v1 — 445 canonical-tree
  files identical in place; 64 official tiles identical after the zoom
  renumber. `guides/`, `acts/`, `tips/` trees diff-clean vs v1.
- **HTTP smoke test** (local `python3 -m http.server` over `dist/`): 200
  for index, both app scripts, styles, sw.js, MapLibre JS/CSS, both glyph
  PBFs (via %20 URLs), all data files, brand SVG, og-image, sample tiles
  from every base incl. official zooms 1/2/3, and sample static pages.
- **Media card**: `dist/assets/og-image.jpg` is byte-identical to the
  provided `media-card-poster.jpg`; index.html's og:image/twitter:image
  already point at it.
- **Not done**: no real-browser/WebGL render test was possible from this
  environment. First side-by-side check should confirm: cluster rendering
  and count glyphs, tile alignment at several zooms on all three bases,
  day/night swap, pin tap targets on a phone viewport, and the official
  warp overlay against v1.

## Open items

1. **`photoRl` coverage is 0 in the current dataset.** The details panel
   renders real-life counterpart photos wherever a record carries
   `photoRl`, but v1's `dist/data/community.json` as copied contains no
   `photoRl` fields (the v1 photo-pair patch had not landed in dist when
   v2 branched). When the v1 data gains `photoRl`, drop the new
   community.json into v2's `dist/data/` unchanged — no code change
   needed.
2. **Browser render QA** (above) before any cutover decision.
3. **Glyph ranges**: only 0–255 is vendored; cluster labels are digits and
   "k" abbreviations, fully covered. If future symbol layers need more
   characters, vendor the matching ranges.
4. **SEO regeneration**: v2 ships v1's generated static pages; regenerating
   them after a data change uses v1's `scripts/build-seo.mjs` (not copied;
   the data files it consumes are here and byte-identical).

## Repository notes

The GitHub push tooling carries text files only, so the binary assets are
**not in the repo**: all `*.jpg` map tiles, `dist/assets/og-image.jpg`,
and the two glyph `*.pbf` files exist in the local build and must travel
with `dist/` at publish time — exactly how v1's repo treats its tile
JPGs. Everything else (HTML/CSS/JS/JSON/SVG, including the vendored
MapLibre JS/CSS) is pushed. The repo's initial README (from repo
creation) is replaced by this project's README.md.

## Post-build data refresh (Baxter, 2026-11-26)

- dist/data/community.json replaced with v1's photo-patched dataset (sha256 da15599cb28ae16e…): 2,106 pins with in-game photos, 1,346 with real-life photos, 1,211 with both. The side-by-side photo rendering described above now has full data behind it — no code change was needed.
- Service worker restamped: cache leonida-fieldnotes-b546fa6f53066099.

## Post-build QA — real-browser WebGL test (2026-11-26, Baxter)

Ran the owed real-browser test locally (headless Chromium, SwiftShader WebGL2) against a local server:
- MapLibre canvas renders; WebGL2 active; custom Fieldnotes basemap draws correctly.
- Pins render with category colours when zoomed; wheel zoom works; GPU layers live.
- Deep link #place=community-b2 opens the correct details panel (Akoya Condominium) with counterpart honesty label and GTADB photo credits.
- Zero console/page errors across load and interaction.
- Caveats from static captures: at fit/world zoom, cluster bubbles were not visible in the first screenshot (pins confirmed on zoom-in; possibly capture timing), and the deep-link camera flight was not confirmed in headless capture (panel verified). Worth one human eyeball on the live-style build before cutover, but no blocker found.
- Data synced 2026-11-26 to the refreshed dataset (4,716 locations, ig 2,117 / rl 1,347); service worker restamped to cache leonida-fieldnotes-18dfb8def2dbd532. Notebook storage key preserved.
- QA artifacts: qa-shot-initial.png, qa-shot-akoya.png, qa-shot-zoomed.png, qa-shot-synced.png, qa-cdp.mjs in this folder.

## Phase 1 — mission / missables / robbery / codes layer (2026-11-28, Baxter)

Built from the best-guide-site research roadmap (items A1, A3, B1+B2, C4) and the tiered confirmed-facts report. All prose is original writing compiled from cited facts; confidence tiers are preserved per record and never upgraded.

- **Data** (new, in `dist/data/`): `missions.json` — Prologue + 5 chapters, 90 named mandatory mission records + 6 optional, with the 91 total and the 93 Story Recap reconciliation (two optional Billy missions; one Chapter 3 name not consistently published, recorded as a count note rather than invented; two finale names withheld by sources, listed as such). Unlocks on 14 records, rewards on 7, PONR flags on Tourist Trap and Checking Out. `missables.json` — 11 items with deadlines. `robbery.json` — 9 target types (counts, unlocks, reported payout ranges, completion conditions, cooldowns — unpublished timers recorded as unknown, never invented), car-resale routing by tracker tier, the 4-step Heat escape sequence, money-by-chapter. `codes.json` — 7 code entries (fixed / disputed / randomised kept separate; the alien-lab code is presented as disputed variants, never one definitive number) + 4 key items with unlock missions.
- **In-app**: a "Story & crime" dialog (Chapters / Before you move on / Robbery / Keys & codes tabs) fed by those files. Mission and missable ticks reuse the notebook's existing `found` list — the storage key, state shape, `validateBackup` and backup format are byte-for-byte untouched, so ticks persist, export, import and merge like any discovery. Robbery cards link to the existing money guide entries and, where names support it, to name-matched community pins, labelled as name matches, not verified targets. No coordinates were invented; nothing new is pinned.
- **Static pages**: `scripts/build-phase1.mjs` generates 19 pages in the existing acts/tips template — `missions/` (hub + 6 chapter pages), `missables/`, `robbery/` (hub + 9 strategy pages), `codes/` — and the sitemap gained all 19 URLs (235 total).
- **Offline**: the four new data files joined the `prepare-offline.mjs` hash inputs and the service-worker CORE list. Cache restamped to `leonida-fieldnotes-961947fa87cae408`. `premium.js` untouched (sha256 b2a37edcea80a792…); `community.json` untouched (a6ddcb11bffae1e4…).
- **QA** (`qa-phase1.mjs`, headless Chromium/WebGL2, local server): map renders, 4,883 places, zero storage warnings; dialog opens with 6 chapter sections / 96 mission rows; a mission tick and a missable tick wrote into `leonida-fieldnotes:v1`'s `found` list with the state shape unchanged (same 10 keys) and survived a reload (progress 0/90 → 1/90); robbery tab renders 9 cards incl. Heat and Randy figures; codes tab shows 092319, the randomised-safes entry and the Key Cloner; "Places on the map" closes the dialog and filters to the 9 name-matched pawn places; deep link `#place=community-b2` still opens Akoya Condominium. Two resource errors in the headless run were `ERR_TUNNEL_CONNECTION_FAILED` on remote GTADB photo URLs (the sandbox browser proxy path; the same URLs return 200 via curl, and the app removes failed photo figures by design) — no app-code errors.
- **Not yet published**: the publish step is the standing Mac → ChatGPT "Publish site update" route, which needs a Mac-driving agent; the verified package is `~/workspace/leonida-fieldnotes-v2-phase1.zip`. Live still serves cache `leonida-fieldnotes-18dfb8def2dbd532` until that publish lands and is verified from the VM.


---

# Phase 2 — Critique Fix Pass (built 2026-11-28, cache leonida-fieldnotes-f6877ea9c24ef07b)

Answers Grok's brutal critique (research/grok-brutal-critique-2026-11-28.md) and Sean's
"it's confusing — there needs to be a menu to select missions" note. Builders:
scripts/page-template.mjs (shared template), scripts/build-phase1.mjs (rewritten on the
template), scripts/build-phase2.mjs (new). QA: qa-phase2.mjs.

## What shipped in the build

1. **Unified menu everywhere** — Map · Missions · Robbery · Missables · Codes · Secrets ·
   Guides · Vehicles · Notebook, identical markup/order on the app (index.html .site-menu)
   and every static page (template .main-menu), including a nav-unification pass over the
   215 v1-generated pages (acts/, guides/, tips/, privacy.html) that previously carried a
   different 4-link nav. Secrets is a first-class menu entry landing on a new index.
   Notebook in the app menu switches to the notebook view; on static pages it links to
   the app (/#notebook — the app ignores unknown hashes, lands on the map; the notebook
   is one tap from there).
2. **Mission picker** — Missions hub: chapter tabs (Prologue + Ch.1–5) each listing that
   chapter's missions in order, rows anchored to chapter-page mission ids, plus a
   name filter that searches across all chapters. In-app "Story & crime" dialog: chapter
   jump select + name filter, mission names are links to chapter-page anchors, Ch.1/Ch.2
   walkthrough links inside the chapter sections. Two taps to any mission, mobile too.
3. **Walkthroughs** — missions/chapter-1-walkthrough.html and chapter-2-walkthrough.html:
   original prose folded from Baxter's route cards (mission order, gates, codes,
   missables, the Fontana Coquette '64 free-registration play, Moses' six-job table at
   $18,610), spoiler-gated headers, prep boxes, numbered steps, PONR warnings before
   Tourist Trap / Checking Out, "Things to Do Next" closes. Linked from chapter hubs,
   the missions hub, and the dialog.
4. **Answer pages** — missions/how-many-missions.html (91 vs 93 reconciliation table +
   the 118 denominator warning + FAQ), missions/how-long-to-beat.html (60–80h story,
   ~200h platinum, full needed-vs-total 100% table: 15/18 sets, 100/125 flamingos,
   300/397 stunts, 100/255 animals, 200/277 vehicles, 70/80 challenges),
   robbery/how-to-make-money-fast.html (chapter-gated ladder, Moses $18,610, vaults
   ~$205K end-Ch.4, Randy $30K+/car with the no-verified-total honesty box, ATM $104K/hr
   labelled single-source). Answer-first boxes, FAQ sections with FAQPage JSON-LD,
   "Checked 2026-11-28" stamps, fact tiers preserved exactly.
5. **Featured vehicles** — guides/featured-vehicles.html: Coquette '64 (tracker None,
   firsthand-resolved), Penumbra FF '97, FR36 with stat block (reported tier), Kamacho
   (single-source), Spiderweb Coquette, Cheetah '95 (Ultimate-only), Ganado starter;
   WAiNK scan + registration explainer; tracker-tier → buyer routing table. Scoped
   honestly as featured, with the 277-model full count stated as the tracked total.
6. **Secrets index** — secrets/index.html generated from guides.json (29 Easter-egg +
   25 hidden-location entries), tier-labelled, unpinned rule restated.
7. **SEO pass** — unique title + meta description on every Phase 1/2 page, OG tags
   (og:site_name added), honest JSON-LD only (WebSite on the app, ItemList on hubs,
   FAQPage where a real FAQ exists — no ratings/reviews), internal linking
   hub ↔ walkthrough ↔ missables ↔ robbery ↔ codes, sitemap regenerated at 242 URLs.

## Data reconciliation note

missions.json holds 96 records: 90 mandatory listed + 6 optional. The headline 91st
mandatory mission is Chapter 3's 26th — reported by count in every source, named in
none. Every surface (hub, chapter page, how-many page) discloses this rather than
inventing a name. The dialog progress line counts listed mandatory (…/90) accurately.

## QA (qa-phase2.mjs, headless Chromium + local server)

- Routes 21/21 return 200 (all new pages + Phase 1 surfaces + data + sw.js + sitemap).
- Nav identical (9 labels, same order) across 10 page types: app, hub, walkthrough,
  money page, secrets, vehicles, v1 guide page, v1 act page, tips, privacy.
- App boots: WebGL canvas live, 4,883 places, 9 menu links, no storage warning.
- Dialog picker: filter isolates a mission by name, chapter jump opens the chapter,
  96 mission row-links with correct chapter-page anchors, 2 walkthrough links.
- Hub picker: 6 tabs / 6 lists, tab switch + cross-chapter filter + anchors verified.
- Notebook ticks persist (setItem write contains the ticked id; tick survives reload;
  storage key/shape untouched — premium.js sha256 b2a37edc… and community.json
  a6ddcb11… byte-identical to Phase 1).
- Deep link /#place=community-b2 still opens the right place. Zero app console errors
  (2 ERR_TUNNEL entries are the sandbox photo proxy, same as Phase 1).

## Distribution state

- GitHub: all 250 changed text files pushed to seanebones-lang/leonida-fieldnotes-v2
  main in 5 batches (fad7ea95, 590241ba, 920c5bec, ac69f353, b9c65e00).
- Zip: ~/workspace/leonida-fieldnotes-v2-phase2.zip (811 files, 19.7 MB, Phase 1
  exclusions). **Publish via the Mac Safari ChatGPT route and live verification were
  still outstanding when this report was appended** — the expected live cache id after
  publish is leonida-fieldnotes-f6877ea9c24ef07b.

## Phase 3 — best-guide build (shipped 2026-11-28 evening, live-verified)

Built from the gap research's ranked list (winners' navigation skeleton, notebook trust
hardening, trophy-roadmap and patch-tracker genre formats, robbery location honesty),
answering the Claude and Grok critiques. Live cache id:
**leonida-fieldnotes-3953f3dda2312418**. GitHub batches cf92928a, ada32e932, 5520bd2e
(+ this report batch). Published through the standing ChatGPT route (Phase 3 zip =
dist contents at root, 900 files); live sw.js matched the local stamp before the
smoke test ran.

1. **Rail rebuild (app).** The flat filter-chip row is gone. In its place: a grouped
   category rail (Discoveries / Wheels & work / Money & trade / The world / Mine) with
   found/total counts inside the rail, per-row "Only" isolate (row name) and visibility
   switch — all driving the existing `state.pinOff` category state, kept in sync with
   the map pins panel and the More dialog (one state, three controls). Header controls:
   **Next unticked** (nearest unticked positioned place to the selection/map centre),
   **Hide found**, **100%-only** (sourced guides minus region/area entries), and the
   **Verified core** toggle. Search results jump straight to a place, as before.
2. **Server-rendered hub/homepage.** The app page now carries a real content section
   under the map: quick answers (91 missions · 60–80h · current version 01.002.002 ·
   4,883 places / 167 verified guides), a collection index, essentials and latest
   changes — plain HTML for crawlers. Plus a server-rendered page per category
   (22: every community category + the guide-only categories), places grouped by
   area with deep links, guides listed alongside.
3. **Notebook safety.** Exports are now a versioned v2 envelope
   (`format:'fieldnotes-notebook', formatVersion:2, checksum` = FNV-1a over the
   notebook JSON) around the **unchanged** notebook state object — the storage key,
   state shape and validateBackup path are untouched, and v1 backups still import.
   Imports verify the checksum, then merge (never overwrite), and snapshot first.
   Rolling local snapshots (max 3, separate storage key): daily on load, before
   import / reset / restore, with a restore UI. Progress transfers between devices
   by link or QR code (vendored qrcode-generator 1.4.4, MIT; payload = found +
   favorites only, merged on arrival via load or hashchange, hash cleaned after).
   The permanent-ID / never-break-a-tick promise is published in the data dialog,
   the About dialog and the changelog.
4. **Trophy roadmap** (`guides/trophy-roadmap.html`): the genre's 10-field header
   (4/10 · ~200h · 55 trophies 1/2/6/46 · online 0 · glitched 0 · difficulty n/a ·
   hardest = A Long Road · min playthroughs 1 · 19 Nov 2026), three timed phases,
   Timer-Savers, the thresholds table, and the Balcony Meditation trophy
   (Positive Mental Attitude) carried as **DISPUTED** — PowerPyx + KeenGamer
   "potentially missable" vs NerdSnack "none" — with the safe play stated and an
   in-game settlement promised.
5. **Patch tracker** (`updates/`): quick-answer header (current 01.002.002),
   version table (01.002.002 / 01.002.001 / 01.002.000 with the two note-less
   updates kept visibly unexplained), the 7 official fixes each labelled Official,
   outlet-reported sizes labelled reported, a "what the patch did NOT fix" section
   (launch money glitch still working — reported, single-source chain), a "still
   unknown" section, and "last checked 2026-11-28 against [named sources]".
6. **Per-mission pages — all 96** (`missions/<mission-id>.html`), Chapter 3's 25
   included: spoiler-gated brief where a sourced note exists; where none exists
   the page says so plainly and carries the verified facts only — **no invented
   steps anywhere**. Rewards/unlocks/PONR facts table, walkthrough cross-links
   (Ch.1/2), missables tied to the mission (inside / closes-at, mapped from the
   missables dataset), Things to Do Next, Article JSON-LD dated 2026-11-28.
   Registered in the hub picker, the in-app story dialog (name links now open the
   mission page) and the sitemap.
7. **Robbery located subset.** `robbery.json` gained located data counted firsthand
   from the open datasets: jewellery **2 of 20**, pawn **5 of 15**, fences 7
   fence-tagged records, Pay 'n' Spray **2 of 19** (the control case), and explicit
   "located 0" notes with reasons for payday loans, hideouts, vaults and bank jobs
   (the ~10 dataset bank branches are real-world landmark names, NOT identified
   jobs — listed as none rather than guessed). Every robbery page (static + in-app
   dialog) carries its "located X of N" label and Show-on-map buttons. No invented
   coordinates; no approximate placements were needed or used.
8. **Verified-core map layer.** New notebooks open on the core: the 167 sourced
   guides (+ the user's own pins), with the 4,716-pin community dataset behind the
   Verified core toggle in the rail. The verified count is stated on the homepage.
   Existing notebooks are unaffected (the setting defaults on; their stored data
   is byte-identical in shape).
9. **Changelog** (`changelog/`): dated entries for v2 launch + Phases 1–3, byline
   Baxter McDonnell · NextEleven, and the note that per-page dates come from each
   page's data file — no blanket stamp. Trophy / Updates / Changelog links added
   to every template page footer (the 9-item main menu is unchanged).

Data notes: community.json was verified byte-identical between the local tree and
the live site before packaging (no GTADB refresh had landed). premium.js untouched
(sha256 b2a37edc…). The rail intentionally has no "region" row: region/area guides
were never a pinnable category in the app's CATS system (the area picker covers
them); the Only-isolate result sets therefore keep region guides visible, matching
the pre-Phase-3 pins-panel semantics.

QA: `qa-phase3.mjs` locally and `qa-phase3-livebrowser.mjs` against the live bytes
(the sandbox's headless Chrome has no direct egress, so live bytes were exercised
through a local reverse proxy — scripts/live-proxy.mjs — after direct fetch checks
confirmed the content). Live results: all **363 sitemap routes 200**; cache id
match; menu identical (9 labels) on the app and sampled inner pages incl. all new
page types; hub picker live (chapter tabs + name filter → per-mission page);
dialog picker live (mission name → own page); v1 notebook seeded → loads with
ticks intact and core default on; rail groups/counts render; Only isolate;
100%-only drops region guides (167→156); core off reveals 4,883; Next unticked
opens a place; v2 export checksum verified; import round-trip restores ticks and
takes its pre-import snapshot; QR renders as SVG; transfer merges via both fresh
load and hashchange with the hash cleaned; deep link #place= opens details;
zero app console errors (the only error-class entries were the sandbox's
ERR_TUNNEL photo-proxy fetches, one QA-stub blob artifact, and Cloudflare
challenge-platform POSTs 405ing against the GET-only test proxy — all artifacts
of the test rig, none from the app).

## Phase 1 desk pass — Neon roadmap fixes (built locally 2026-11-28, NOT published)

Built from Neon's roadmap Phase 1 desk items. Every factual claim was
source-checked before a page changed; verdicts and sources live in
research/trophy-source-check-2026-11-28.md and
research/codes-expansion-2026-11-28.md. Excluded per Sean's decisions:
Rockstar poster map toggle kept; Premium link kept.

1. **Trophy roadmap** — all 4 Neon claims verified TRUE against PowerPyx +
   independent guides and fixed: A Long Road = 100% completion (not story);
   WAiNK row = 100 locations of 108 (separate from vehicle scans); stunts
   row = 397 total (130 jumps / 202 bridges / 40 knife / 25 base), 300
   needed; vehicles row = 200 discovered by WAiNK scan of 277 (not owned).
   The Balcony Meditation card stays DISPUTED, updated with PowerPyx's
   current 0-missable position vs KeenGamer/Checkpoint "not settled".
2. **Codes** — dist/data/codes.json grew 7 → 49 tiered entries (34
   confirmed multi-source, 12 reported single-source, 3 disputed incl.
   Saber 1122/1965 and Firewatch 69185/691865) and gained all 61
   milestone-gated cheats (count corroborated by Tracker.gg, RockstarSpy,
   KeenGamer, GameX; inputs tiered 21 confirmed per RockstarSpy's audit /
   40 reported). Neon's "Kingpin Bowling 0330" was found in NO source and
   rejected. /codes/ rebuilt with two sections: Safe & Door Codes
   (click-to-reveal) and Cheat Codes, plus the key-items table. The in-app
   Story & crime codes tab picks up the new safe codes automatically
   (app.js unchanged).
3. **Patch tracker** — Xbox build label 1.0.2.2 for 01.002.002 added; the
   unpatched exploit is named (Apollo Aggregates Red Barn loot-respawn,
   multi-outlet REPORTED, upgraded from single-source); the Chapter 3
   Missing Persons / Jason-greyed-out softlock added as REPORTED with the
   player workaround; 30 FPS lock stated; and the page now records that
   NO follow-up patch or Rockstar acknowledgment existed as of 28 Nov
   (the viral 25 Nov performance-patch claim was checked and found fake;
   one single-source X report of a patch in the works is labelled as such).
4. **Missables** — chapter-saves entry updated: 01.002.002 officially fixed
   the launch autosave problems (manual saves still the protection).
   Added, both multi-source CONFIRMED: Irredeemable Criminal Profile
   (permanent, non-trophy) and Pilot Pete's Jason-only Chapter 4 chain
   (character-locked, not missable). Items 11 → 13.
5. **Mission pages** — build-phase3.mjs rendered the raw boolean
   `ponr: true` as `<td>true</td>` on the 2 PONR mission pages; now renders
   human text. Verified: 0 of 96 mission pages contain a raw boolean fact
   row; the app dialog already rendered human text and was untouched.

Builders: scripts/build-phase1.mjs (codes section), scripts/build-phase3.mjs
(trophy, patch tracker, changelog, mission facts). Rebuilt phase1 → phase2
→ phase3, restamped via prepare-offline.mjs.
**New local cache stamp: leonida-fieldnotes-fbd861974222c599** (was
3953f3dda2312418 live). premium.js sha256 b2a37edc… and community.json
a6ddcb11… byte-identical; notebook key/shape untouched.

QA: all 363 sitemap routes 200 locally; qa-phase3.mjs full pass (nav,
rail, core, export/import checksum, QR, transfer, deep link — only
test-rig artifacts: ERR_TUNNEL photo-proxy noise + one QA-stub blob);
qa-phase2.mjs pass; qa-phase1.mjs pass on a fresh profile (tick writes +
persists, notebook shape = same 10 keys, schemaVersion 1; note the script
needs an external server on :8931 and its persisted .qa-profile makes
repeat runs toggle ticks off — run it fresh). node --check passes on
app.js and premium.js. NOT published, NOT pushed — awaiting main-agent
verification and the standing publish route.

## Removals + polish pass (built 2026-11-28, cache leonida-fieldnotes-0ed352c7006bace2)

Baxter's calls, approved by Sean's "your call": the Rockstar poster base comes
off, the Premium sales push goes dormant, plus the roadmap polish items.
Built locally only — NOT published, NOT pushed, Mac untouched. Live still
serves leonida-fieldnotes-fbd861974222c599 until the publish route runs.

1. **Poster basemap removed entirely.** app.js: BASES is now
   ['fieldnotes','community']; the poster bridge (POSTER_SCALE,
   posterToLngLat/lngLatToPoster), the warp grid (gridAt) and every
   base==='official' branch are gone — toDisplay/fromDisplay are the canonical
   conversions only, baseDef/baseBounds are single-path, the base-official
   source+layer are out of the style, and the About credits no longer link
   Rockstar's artwork. index.html: the Official toggle button is gone, meta
   descriptions and the About dialog now describe two basemaps (with one
   honest paragraph recording the removal and why). map-config.json:
   bases.official and officialMapUrl deleted, publicNotice updated.
   dist/assets/map/official/ (64 tiles, 11 MB) deleted. The stale footer
   basemap line was also stripped from all 215 v1-generated pages (new
   reproducible footer pass in build-phase2.mjs, alongside the nav pass) and
   from the shared template FOOTER. Fallback verified live in QA: a notebook
   seeded with settings.baseMap='official' loads on the Fieldnotes base with
   no storage warning, and the next persist rewrites the stored value to
   'fieldnotes' (validateBackup's BASES gate — notebook key/shape untouched,
   10 keys, schemaVersion 1).
2. **Premium dormant.** The only UI entry point was the header
   .premium-open button in index.html — removed. premium.js is byte-identical
   (sha256 b2a37edcea80a792…), still loaded, and inert: it binds an empty
   .premium-open NodeList and renders into the dialog, which stays in the DOM
   with all six ids (premium-status/-buy/-form/-code/-result/-dashboard)
   present. Grep: no HTML page references premium-open or links the dialog;
   the only premium-dialog reference left is the dialog element itself.
   Prose mentions that are game content (Sunrise Premium Autos, "premium
   rates") and the privacy page's informational unlock-code section are not
   entry points and stay. The Stripe link inside premium.js is untouched.
3. **Secrets filters.** build-phase2.mjs secrets section now renders filter
   buttons built only from fields the data carries: type (category — all 54
   entries) and region (the app region key — 25 of 54 entries carry one; the
   other 29 sit under an explicit "No region tag" bucket). The free-text
   `area` is prose, so it is displayed on the card, never used as a filter
   dimension; no chapter/reward filter was built (the dataset has neither
   field). Client-side filtering with a live count and an empty-state line.
   QA against data-derived expectations: type=Easter eggs → 29, +region=
   Port Gellhorn → 3, No region tag → 29, reset → 54. All exact.
4. **viewport-fit=cover + phone pass.** The shared template's viewport meta
   gained viewport-fit=cover and all template pages were regenerated (the
   app page already carried it). New qa-polish.mjs at 390×844: app, /codes/,
   /secrets/ and a mission page all report scrollWidth == innerWidth (no
   horizontal scroll), the 9-item menu is visible and inside the viewport,
   the rail renders (47 rows), and exactly 2 base buttons exist.
5. **Mission page template v2.** build-phase3.mjs now renders structured
   blocks — Rewards (prep box, from `reward`), Unlocks (prep box list, from
   `unlocks`), Point of no return (warn box, from `ponr`) — under a
   "Rewards, unlocks & warnings" heading, replacing the fact table on all
   chapters' pages. missions.json carries NO objectives, fail-state or
   troubleshooting fields on any of the 96 records, so those blocks were
   not built and nothing was invented; spoiler-gated briefs and the honest
   walkthrough-status text are byte-for-byte the previous rendering.
   Coverage check: exactly the 21 missions with sourced reward/unlocks/ponr
   data carry the blocks heading (Chapter 3: 3 rewards + 3 unlocks across
   its 25 pages; its other 22 pages keep the brief/status only).
6. **Changelog** entry dated 2026-11-28 added at the top of the generated
   changelog (poster removal + rationale, Premium dormancy, secrets
   filters, mission blocks, phone polish), byline Baxter McDonnell ·
   NextEleven; a matching one-liner tops the homepage "Latest changes".

QA (all local): node --check app.js OK. qa-phase1 (fresh profile): boot,
story dialog, ticks write+persist across reload, tabs, map-match, deep
link — pass (2 ERR_TUNNEL photo-proxy errors, the known test-rig noise).
qa-phase2: nav identical on all sampled pages, sitemap 363, dialog + hub
pickers, tick persistence, 0 app errors. qa-phase3: all sampled routes,
rail/Only/100%-only/core-off (167→156→4,883), v1 notebook compat, v2
export checksum, import merge + snapshot, QR, transfer, deep link — pass
(the 1 non-tunnel error is the known QA-stub blob artifact). qa-polish
(new): sitemap 363/363 routes 200; poster fallback, base switching,
day/night, premium dormancy, secrets filters, phone viewport — all pass,
0 app errors. premium.js sha256 b2a37edcea80a792… and community.json
a6ddcb11bffae1e4… byte-identical to before the pass. New cache stamp:
leonida-fieldnotes-0ed352c7006bace2.
