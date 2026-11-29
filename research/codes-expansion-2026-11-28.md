# Codes Expansion Research — 2026-11-28

Task: research the full fixed safe/door code list (Neon claimed 35+) and the
61 milestone-gated cheat codes claim; build a tiered dataset
(CONFIRMED = 2+ independent sources agree digit-for-digit /
REPORTED = single source, or audits disagree).

Sources read firsthand: GameRant master list (gamerant.com, Nov 22),
GTAScoop (gtascoop.com, updated Nov 28), TheGameExtras (thegameextras.com,
updated Nov 29 — itself a cross-check audit across GTAScoop/GTADojo/
Outputlag/ShowGamer/Destructoid/Sportskeeda/Dexerto/gta.guide/GTADB/
GTA6Info), Leonida Hub (leonidahub.org), NerdSnack, ShowGamer, GTADojo,
Polygon, TheGamer, Beebom (Marbelle). Cheat sources: Tracker.gg,
RockstarSpy audit (Nov 25), KeenGamer, GameX (gamex.jp, updated Nov 28).

## Neon's named examples — verdicts
- Marbelle Hotel 955214 — CONFIRMED (Polygon, TheGamer, Beebom, GameRant,
  GTAScoop, Leonida Hub, NerdSnack).
- "Area 69" 69185 — the Mount Kalaga firewatch tower shed. GameRant prints
  69185 ("Area 69 Watch Guard Logbook"); ShowGamer and GTAScoop print
  "69185 or 691865". Tier: DISPUTED (primary 69185, variant 691865).
- Del Rio Garage 92665 — CONFIRMED (GameRant, GTAScoop, GTADojo,
  TheGameExtras).
- "Illegal Ops 6823/6969" — these are specific hideouts, not a generic
  pair: Brooks Boatworks 6823 and La Cascara Motel 6969 (Kolt & Associates).
  Both CONFIRMED (GameRant, GTAScoop, Leonida Hub, NerdSnack, ShowGamer,
  TheGameExtras, GTADojo).
- "Kingpin Bowling 0300/0330" — 0300 CONFIRMED everywhere. **0330 appears
  in NO source found — REJECTED as uncorroborated.**

## Safe & door codes dataset (as built into dist/data/codes.json)
CONFIRMED (multi-source): 0420 Moonstone lab · 7700 Brian's Lockup ·
092319 Party House · 2727 Vamos shed · 2008 Delights office safe ·
1680 Casa de Empeño · 6815 Richardson Jewelry · 0104 Donovan Banks ·
3718 Pete's hangar · 6823 Brooks Boatworks · 6969 La Cascara Motel ·
0300 Kingpin Bowling · 6769 Sunrise RV Park · 7777 Nova Auto Junkyard ·
2121 Farm Fix meth lab · 4444 Janjak's Garage · 4124 Illegal Sneaker
Trade · 8046 Saber Shipping Yard · 1886 Palmer Fishing Warehouse ·
44017 Cottonmouth Lake trailer · 0072 Pelican Valley outpost safe ·
CLEAVES Pelican Valley computer · 0212 Pelican Valley boathouse ·
955214 Marbelle Hotel · 92665 Del Rio Blvd garage · 360782 Red Apple
Orchard garage · 789987 Black Eagle warehouse door · 031462 Black Eagle
safe · 62412 Belville abandoned laundromat · 010317 President's bunker
door · 2975 President's safe · 085355 IAA black site hatch ·
MUFFINS QUEEN 15 Bayside apartment laptop.
(1965 Casa Guardia is printed by GameRant + GTAScoop but TheGameExtras
flags the number as needing a second check because it collides with the
disputed Saber code — held at REPORTED.)

REPORTED (single-source or audit disagreement): 1965 Casa Guardia ·
2404 First Impressions shutter (GTAScoop+GameRant print it;
TheGameExtras lists it as single-guide) · 5853 Rococo Rich (GTAScoop
only) · 4207 Mall Rats (GTAScoop + Leonida Hub, both flag "may vary") ·
1999 Balsero Kitty Litter lab (GameRant only) · 1819 Watson Bay Safehouse
(GameRant; TheGameExtras lists as single-guide) · 9790 Slum House
(GameRant only) · 7869 Stormy backroom (GameRant only) · 4242 Belpoint
Shipwreck (GameRant only) · 090607 IAA brainwashing-program door
(GTAScoop only) · President Russo 0612 computer login (GTAScoop only) ·
6156 Nancy's garage (GTAScoop only).

DISPUTED: Saber Shipping Facility safe — 1122 (GameRant, our earlier
creator run) vs 1965 (some guides, per GTAScoop); Firewatch shed —
69185 vs 691865.
RANDOMISED (no fixed code exists): robbery safes in stores/banks/pawn/
payday loans; Avery Pawn (one player's 6499 is a roll, not a code).
ALIEN LAB: unchanged — dream-shown variants 2314/2341/2134, per-player.

Counts: 33 CONFIRMED + 12 REPORTED + 2 DISPUTED fixed entries (+ the
pre-existing randomised entry) — Neon's "35+" is in the right territory
only if reported entries are counted; we publish tiers, not a padded
headline count.

## Cheat codes — the "61" claim
**Count CORROBORATED by 4 sources**: Tracker.gg ("61 cheats", updated
Nov 26), RockstarSpy (Nov 25 audit), KeenGamer, GameX. Split is
consistent everywhere: 10 Player / 11 Combat / 21 Vehicle spawns /
3 Environment (time & weather) / 16 Screen filters. All 61 unlock only
after finishing the story (91 missions); each then has its own milestone
requirement; using one disables trophies/achievements and saving for the
session (PowerPyx trophy guide confirms the penalty).
**Inputs**: RockstarSpy's Nov 25 audit cross-confirmed only **21 inputs**
(identical on 2+ named outlets); it listed the other 40 inputs as TBC.
Tracker.gg (Nov 26) and GameX (Nov 28) now print all 61 inputs and agree
with each other digit-for-digit on every row checked — but given
RockstarSpy's audit, we tier conservatively:
- CONFIRMED tier on our page = the 21 RockstarSpy-cross-confirmed inputs.
- REPORTED tier = the other 40, printed with their Tracker/GameX input
  and labelled reported (two lists agree; wider audit still pending).
No input was invented; every sequence below is copied from Tracker.gg
and cross-read against GameX.

### All 61 cheats (name — effect — unlock — input — tier)
PLAYER (10)
1. $250,000 — gives $250,000 — Finish the story — ↑→↓←↑←↓→ — CONFIRMED
2. Drunk — you and partner drunk — Spend $2,500 on alcohol — ↑←→↑↑←→↑←→ — CONFIRMED
3. Raise Heat Level — raises heat — Lose/escape a 3-star wanted level 25 times — ←↓→↓↑↓↑ — CONFIRMED
4. Raise Wanted Level — raises wanted level — Escape a 3-star wanted level 50 times — ←↓→↓↑→↑ — CONFIRMED
5. Unlimited Focus — Focus never runs out — Finish the story — ↓↑↑↓↑↓↑↓↑→ — CONFIRMED
6. No Fall Damage — immune to fall damage — Survive a 40ft freefall 20 times — ↓↑↑↑↑↑↑↑↓ — REPORTED
7. Parachute — adds parachute — 50 skydives/base jumps from 300ft+ — →↑←↑→↑←↑→ — REPORTED
8. Body Armor — adds body armor — Complete 100 workouts — ↓↑←↑↑↑↑↑↓↓ — CONFIRMED
9. Repair Vehicle — fully repairs current vehicle — 1st place in 10 races (Gellhorn/Thrillbilly/Boone) — →↓↓→↓→→↓ — REPORTED
10. Unlimited Nitrous — nitrous/fuel never run out — Complete 50 stunt jumps — →↓↓→↓→→← — REPORTED
COMBAT (11)
11. Max Ammo — fills all ammo — Win 25 bronze-or-better shooting-range medals (requirement disputed: PC Gamer says 20) — ↓↑→↓←←↑↑↓← — CONFIRMED
12. Infinite Ammo — ammo never runs out — Win 25 silver-or-better range medals — ↓↑→↓←←↑↓↓↓ — CONFIRMED
13. No Reload — no reloading — Win 25 gold range medals — ↓↑→↓←←↑↓↓↑ — CONFIRMED
14. All Explosive Weapons — all explosive weapons + full ammo — Throw 100 grenades — →↑←↑→↑←↑← — REPORTED
15. Incendiary Ammo — all ammo incendiary — Burn 100 enemies — ↓↑→↓←↓↑→↓↓ — REPORTED
16. Exploding Bottles — bottles explode when damaged — Throw 100 molotovs — ↓↑←←→↓↓↑← — REPORTED
17. Explosive Shotgun — Mason & Keen Shortstraw w/ explosive shells — Hit 100 enemies with explosive damage — ↓↑→↓←↓↑→↓← — REPORTED
18. Hauners H-AT — adds Hauners H-AT — Blow up 100 vehicles — →↑←↑→↑←↑↑ — REPORTED
19. Attack Force — bullets/melee launch targets — Finish the story — ↓↑←←→↓↓↑↓ — CONFIRMED
20. Exploding Balls — sports balls explode on impact — Hit 20 enemies with explosive damage — ↓↑←←→↓↓↑→ — CONFIRMED
21. Vehicle Force — collisions launch targets — Kill 25 enemies with a vehicle — ↓↑←←→↓←↑↓ — CONFIRMED
VEHICLES (21) — all inputs REPORTED except the three noted
22. Interstate Ambulance — Discover the Interstate Ambulance — ←↑→↓←→→→ — REPORTED
23. Airboat 09 — Complete 5 survival challenges — ←↑→↓←↓↑→ — REPORTED
24. Bravado Banshee — Complete all combat challenges — ←↑→↓←→↑← — REPORTED
25. Tuff BMX — Complete 5 fitness challenges — ←↑→↓←←↑→ — REPORTED
26. Maibatsu Boomazoom — Complete 5 shopping challenges — ←↑→↓←←↑← — CONFIRMED
27. Nagasaki Carbon RS — Complete all exploration challenges — ←↑→↓←←↑↑ — REPORTED
28. '65 Vapid Dominator — Complete all fitness challenges — ←↑→↓←→←→ — REPORTED
29. Progen Emerus — Complete all vehicle challenges — ←↑→↓←→↑→ — REPORTED
30. Inflatable Flamingo — Destroy 50 cocaine flamingos — ←↑→↓←↓↑↓ — REPORTED
31. MTL Pumper — Discover the MTL Pumper — ←↑→↓←→→↑ — CONFIRMED
32. Vapid Stanier G2 Taxi — Complete 5 sports challenges — ←↑→↓←→→← — REPORTED
33. Hauners P-996 Lazer — Complete all challenges — ←↑→↓←↑↑↓ — REPORTED
34. HVY Bulldozer — Discover the HVY Bulldozer — ←↑→↓←→→↓ — CONFIRMED
35. Lapwing Mallard — Complete 5 vehicle challenges — ←↑→↓←↑↑↑ — REPORTED
36. Brimstone Golfer — Complete all sports challenges — ←↑→↓←→↑↓ — REPORTED
37. Hauners Rhino Tank — Complete all survival challenges — ←↑→↓←→←↑ — REPORTED
38. Maibatsu Sanchez — Complete 5 criminal challenges — ←↑→↓←←→↑ — REPORTED
39. Nagasaki Sea Sparrow — Complete 5 exploration challenges — ←↑→↓←↑↑→ — REPORTED
40. Speeder 700 GT — Complete 5 combat challenges — ←↑→↓←↓↑↑ — REPORTED
41. Truffade Thrax — Complete all shopping challenges — ←↑→↓←→↑↑ — REPORTED
42. Western Zombie Bobber — Complete all criminal challenges — ←↑→↓←←↑↓ — REPORTED
ENVIRONMENT (3)
43. Move Time Forward — Find 10 collectible watches — ↓→↑↓→↑↑ — REPORTED
44. Pause Time of Day — Find 20 collectible watches — ↓→↑↓→↑← — REPORTED
45. Cycle Weather — Finish the story — ↓→↑↓→↑→ — CONFIRMED
SCREEN FILTERS (16)
46. Golden Hour — Spend 4 hours holding hands — ↓↓↑→→↑←←↑↑ — REPORTED
47. Powdered Sugar — Scan all space debris with WAiNK — ↓↓↑→→↑←←↑→ — REPORTED
48. Pinhole — Clear 25 gang operations with partner — ↓↓↑→→↑←←↑↓ — REPORTED
49. Neon Jungle — Discover all 16 Girlypop vehicles — ↓↓↑→→↑←←↑← — REPORTED
50. Yesteryear — Discover the Ridgeway — ↓↓↑→→↑←←→↑ — REPORTED
51. Cataclysm — Discover Martha's Vamos — ↓↓↑→→↑←←→→ — CONFIRMED
52. Videotape — Complete 50 activities with partner — ↓↓↑→→↑←←→↓ — CONFIRMED
53. Dark Mirror — Make $500,000 selling vehicles — ↓↓↑→→↑←←→← — CONFIRMED
54. Migraine — Survive 6 minutes at 6-star wanted — ↓↓↑→→↑←←↓↑ — REPORTED
55. Dollhouse — Spend 8 hours with partner — ↓↓↑→→↑←←↓→ — CONFIRMED
56. Bubblegum — Find all 24 Vice City Flamingos cards — ↓↓↑→→↑←←↓↓ — REPORTED
57. Fast Forward — Complete 50 meditations — ↓↓↑→→↑←←↓← — REPORTED
58. Fisheye — Catch 100 fish — ↓↓↑→→↑←←←↑ — REPORTED
59. Faded Glory — Rob 50 stores with partner — ↓↓↑→→↑←←←→ — CONFIRMED
60. Pixel Art — Make $250,000 selling collectibles — ↓↓↑→→↑←←←↓ — REPORTED
61. Hellscape — Steal 100 cop vehicles — ↓↓↑→→↑←←←← — REPORTED

Entry method (all sources agree): D-pad Up for phone, hold L1/LB, press
R1/RB, then the D-pad sequence. Same on PS5 and Xbox.

Sources (verbatim URLs as returned):
- https://gamerant.com/gta-6-safe-codes-keypad-combinations-door-passwords-list/
- https://gtascoop.com/guides/gta-6-safe-codes/
- https://thegameextras.com/guides/gta-6-safe-codes-every-fixed-safe-door-and-keypad-code/
- https://leonidahub.org/en/news/gta-6-safe-codes-avery-pawn-brooks-boatworks-and-the-bowling-alley
- https://nerdsnack.com/gta-6-safe-codes/
- https://tracker.gg/gta6/cheats
- https://rockstarspy.com/gta-6/gta-6-cheats/
- https://www.keengamer.com/articles/guides/gta-6-all-cheat-codes-for-ps5-and-xbox-and-how-to-unlock-them/
- https://gamex.jp/en/gta6/cheats
