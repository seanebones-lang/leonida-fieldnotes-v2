# Neon Roadmap & Plan for Leonida Fieldnotes (2026-11-28)

## Route note
- **Where:** Gemini desktop APP on Sean's Mac, window 2184 — the SAME "GTA VI Guide Site Critique" session as Neon's round-1 and round-2 reviews, immediately after the round-2 page-by-page review.
- **Model:** "Neon" (selector read "Neon, Choose model" throughout).
- **What it was fed:** one attachment (`leonida-roadmap-pack.txt`, 82,198 bytes) containing: a Baxter-compiled state brief (Phases 1–3 shipped + smoke-tested, cache leonida-fieldnotes-3953f3dda2312418, 363 routes 200, team reality, verified corrections to round-1 claims, the master to-do's remaining sections — in-game capture programme + longer game — and the note that Claude's round-2 verdict could not be obtained and why), Claude's round-1 critique (12 points), Grok's round-1 + round-2, Gemini's round-1 review + currency audit, Gemini Neon's round-2 review, and the gap research report on what the winning guide sites do.
- **The ask:** a roadmap and plan to make Leonida Fieldnotes the best GTA VI guide resource available — phased and prioritised, separating (a) buildable-from-a-desk, (b) in-game capture, (c) traffic/search/distribution, (d) monetisation decision points; each phase with concrete steps, rough effort, and what "done" looks like; the single highest-leverage move first; plus what to STOP doing.
- **Capture:** Gemini "Copy response" → TextEdit → plain-text save → read back from the Mac file. Verbatim below (⚬ glyphs are Gemini's own bullet rendering).

## Tiering flags (Baxter)
- The roadmap inherits Neon's round-2 disputed claims as inputs — notably the trophy-roadmap "4 factual errors" (DISPUTED, unverified either way; the roadmap itself sensibly turns them into a Phase-1 source-check task rather than assuming them true) and the robbery/codes counts (consistent with our own labels and the gap research).
- Its legal framing ("DMCA magnet" for the Rockstar printed map layer alongside a paid tier) echoes Claude's round-1 point 6 — a real exposure question already on the record, not a new verified fact.
- Effort estimates are Neon's own ("1 evening", "2–3 evenings") — unvalidated against actual build time.

---

## VERBATIM — Neon's roadmap

The Single Highest-Leverage Move (Do This Before Phase 1)

Turn /codes/ into the fastest, most complete GTA VI Codes & Cheats page on the web.
Right now, /codes/ lists 5 fixed codes and 0 of the 61 milestone-gated cheat codes. Every player searching "GTA 6 codes" or "GTA 6 safe codes" bounces immediately to Tracker.gg or Rock Paper Shotgun.

⚬ Why this is #1: It is 100% desk work (Baxter can build it tonight), requires zero in-game capture from Sean, targets the highest-volume search intent in the game, and gives you a genuinely link-worthy page to distribute tomorrow while your 363-route sitemap indexes.
⚬ Concrete action: Split /codes/ into two top-level tabs—Safe & Door Codes (expand from 5 to all 35+ confirmed codes, including Marbelle Hotel 955214, Area 69 69185, Del Rio Garage 92665, with click-to-reveal spoilers) and Cheat Codes (all 61 milestone-gated cheats with unlock requirements and phone-input syntax).
⚬ Effort: 1 evening (AI desk work).
⚬ Done looks like: /codes/ has 35+ spoiler-toggled safe/door codes, all 61 cheats filterable by category, and zero missing major codes.

What to STOP Doing Immediately

⚬ STOP serving Rockstar's copyrighted printed map. You have a live $6.99 Stripe link on the same site. Hosting Rockstar's copyrighted artwork under a self-declared "fan use" disclaimer while taking money is a DMCA magnet. You already drew your own custom NextEleven basemap—use it as the sole default and cut the legal liability.
⚬ STOP trying to write 96 full prose mission walkthroughs. You have one AI builder and one human player, not IGN's editorial staff. You will never out-write PowerPyx on narrative walkthroughs. Compete on anti-video utility: exact on-screen objectives, map labels, unlocks, missables, fail-states, and atomic troubleshooting.
⚬ STOP hiding behind the "nothing personally verified in-game" blanket footer. Repeating that disclaimer on every page tells players you are an aggregator of aggregators. Replace it with per-page Verified in-game on Patch X badges as Sean plays, and keep Sourced labels only on unverified rows.
⚬ STOP benchmarking against State of Leonida. They won pre-launch mapping; MapGenie won post-launch gameplay tracking. Your real benchmarks are MapGenie (pins/tracking), PowerPyx (missables/trophies), and RPS/Tracker.gg (fast lookup tables).
⚬ STOP pushing the undefined $6.99 Premium link. Zero sales is the market telling you that nobody pays for an undefined "Unlock code" on a site with zero traffic. Hide it until you have traffic and a clear offer.

Phase 1: Fix the Bleeding & Light Up Search (Days 1–5)

Goal: Eliminate factual/legal liabilities, get all 363 routes indexed, and stop losing visitors on obvious gaps.

⚬ (a) Desk Work (Baxter) — Effort: 2–3 evenings
  1. Source-check the 4 disputed Trophy Roadmap facts: Re-verify A Long Road (100% vs. story), WAiNK (locations vs. vehicle scans), Stunts (397 total stunts vs. 130 stunt jumps), and Vehicles (200 discovered vs. owned) against primary trophy lists and fix what is wrong.
  2. Upgrade Patch Tracker (/updates/): Add Xbox version 1.0.2.2, name the unpatched exploit (Apollo Aggregates Red Barn), note the Chapter 3 Jason softlock, and state the 30 FPS lock clearly.
  3. Update Missables (/missables/): Update the autosave warning to reflect 01.002.002's autosave fix, and add permanent non-trophy states (Irredeemable Criminal Profile, character-locked quests like Pilot Pete).
  4. Clean UI/Legal defects: Remove Rockstar's printed map layer; strip raw booleans (Point of no return true) from mission pages; add viewport-fit=cover and run a mobile Lighthouse pass on a throttled Moto-class profile.
⚬ (b) In-Game Capture (Sean) — Effort: Normal play (1–2 hours)
  1. Settle the two highest-value live disputes during normal play: test whether Lucia's Chapter 1 balcony meditation is actually recoverable in Chapter 2, and confirm your Alien Lab dream code behavior.
⚬ (c) Traffic / Search / Distribution — Effort: 2 hours
  1. Submit the 363-route sitemap.xml in Google Search Console and Bing Webmaster Tools; request manual indexing for /, /codes/, /missables/, /updates/, /robbery/, and /guides/trophy-roadmap.
  2. Verify via site:gtavi.nexteleven.dev that Google moves past the old 2-page footprint.
⚬ (d) Monetisation Decision Point
  ⚬ Action: Remove/hide the $6.99 Stripe modal. Leave a single, quiet "Support / Tip Jar" link in the footer if you want one, nothing else.
⚬ What "Done" Looks Like: Zero legal/copyright landmines, zero disputed factual errors on the trophy roadmap, /codes/ and /updates/ are 100% current to 01.002.002, and GSC shows 100+ routes indexed.

Phase 2: Build the Moat — First-Hand Capture & Anti-Video Utility (Weeks 2–4)

Goal: Publish original, player-verified data that GTADB and aggregators do not have, and use it to earn your first real traffic.

⚬ (a) Desk Work (Baxter) — Effort: 1 week
  1. Build Sean's 30-second capture pipeline: A dead-simple local form or markdown/JSON template where Sean drops coordinates, a screenshot, measured payout, and cooldown, and Baxter's build script auto-pins it to the Verified Core map and Robbery tables.
  2. Mission Page Template v2 (Chapter 3 first): Do not write long prose. Upgrade the 25 Chapter 3 mission pages (the money chapter) with exact on-screen objective text, map label, unlocks, fail-state fixes, and a short troubleshooting Q&A block.
  3. Secrets Index filters: Add area, chapter prerequisite, and reward-type filters to /secrets/ so the 54 entries are actually browsable.
⚬ (b) In-Game Capture (Sean) — Effort: 6–10 hours across 3 weeks
  1. The Core Services & Robbery Sweep: GTADB only has 2/19 Pay 'n' Sprays, 2/20 Jewellery Stores, and 5/15 Pawn Shops. Sean captures the missing Pay 'n' Sprays (19), Jewellery Stores (20), Payday Loans (7), Small Banks (14), and Large Vaults (8)—each with exact pin, 1 screenshot, and measured payout/cooldown.
  2. Flip every captured item from Reported to Verified in-game by Sean (Patch 01.002.002).
⚬ (c) Traffic / Search / Distribution — Effort: 2 hours/week
  1. Distribute original data, not site links: Reddit (r/GTA6), GTAForums, and X/Discord hate self-promo links, but they upvote original data. Post a clean breakdown: "I mapped all 19 Pay 'n' Sprays and timed all 20 Jewellery Store cooldowns on Patch 01.002.002 — full table inside" with a link to the interactive map + no-account checklist.
  2. Share the Missables Checklist and Codes & Cheats hub in active "just started GTA 6 / don't want to miss anything" threads.
⚬ (d) Monetisation Decision Point
  ⚬ Gate: Do not monetise yet. Track two numbers in analytics: daily organic/referral visitors and % of users who tick ≥5 items in the Notebook. If people aren't ticking items, you don't have a tracker product yet.
⚬ What "Done" Looks Like: 100% of core robbery targets and Pay 'n' Sprays are pinned and verified in-game (beating GTADB's open dataset outright), Chapter 3 mission pages have anti-video utility, and you have your first repeatable community distribution loop.

Phase 3: Win the Second-Screen Tracker & Long-Tail War (Month 2+)

Goal: Convert casual visitors into repeat 100% completionists and turn traffic into sustainable revenue.

⚬ (a) Desk Work (Baxter) — Effort: 1–2 weeks
  1. Google OAuth Cloud Sync (Conditional): Only build this if Phase 2 proves people are actively using the Notebook. Use a free-tier Supabase/Firebase JSON blob per user—keep local mode, permanent IDs, and QR transfer free forever so you never repeat MapGenie's trust failure.
  2. High-Intent Databases: Ship filterable, fast tables for Weapons and Vehicles (277 bestiary with WAiNK tracker tiers and sale values) using confirmed data.
  3. Atomic Troubleshooting Pages: Use GSC query data to see what stuck players are searching, and spin up concise Q&A blocks inside the matching mission pages.
⚬ (b) In-Game Capture (Sean) — Effort: Ongoing (2–3 hours/week)
  1. 39 Illegal Operations: Capture exact Key Valuable locations for the 39 gang hideouts.
  2. Patch-Day Sweeps: Every time Rockstar drops a patch, Sean spends 30 minutes testing the big open bugs (softlocks, Red Barn glitch, weather, payouts) so Baxter can update /updates/ and stamp affected guides within 2 hours.
⚬ (c) Traffic / Search / Distribution — Effort: 1 hour per patch
  1. Own Patch Day: Being the fastest, cleanest, no-BS patch tracker on r/GTA6 and X within 2 hours of every Rockstar update builds recurring backlinks and brand recognition faster than anything else.
⚬ (d) Monetisation Decision Point (Pick ONE once traffic > 1,000 daily uniques)
  ⚬ Option A (Best for guide traffic): Light, non-intrusive display ads on static guide pages (/codes/, /missions/, /updates/) + game/hardware affiliate links, while keeping the Interactive Map 100% ad-free as your hook.
  ⚬ Option B (Best for tracker retention): A $4.99–$6.99 one-time "Fieldnotes Pro" upgrade that unlocks Cloud Sync + Unlimited Private Pins + Ad-Free Guides, with a written guarantee that core 100% tracking is never capped or paywalled.
⚬ What "Done" Looks Like: Leonida Fieldnotes is the fastest, cleanest second-screen companion for GTA VI—backed by verified in-game robbery/service pins, a trustworthy tracker, rapid patch-day updates, and a monetisation model matched to proven user behavior.
