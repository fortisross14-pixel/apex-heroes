# Apex Heroes — Design Review & Direction

Status: proposal, 2026-12-20. Nothing here is built yet. Decisions marked **[YOU]** need your call.

---

## 1. What the slice does well (keep)

- **Mobile controls.** Twin-stick touch layout, auto camera, ability buttons. Keep it as the baseline and design every new system so it works with thumbs first.
- **Visible power growth.** Every skill node changes the hero's look (gauntlets, wings, halo). That is the best idea in the slice. Build the whole progression around it.
- **Destructible city.** Smashing props and cover feels good. Keep it, but give it consequences (see §5).
- **A small, likeable cast.** Marcus, Vance, Rosa, Thorne, Dev, plus Sledge, Krell and Voss. Good base; they need more to do.

## 2. What's wrong (with numbers)

| Problem | What the code does today |
|---|---|
| City is tiny | Playable area is about 130 × 165 m: five districts fit in one screen of flight. |
| City feels empty | 28 pedestrians walking fixed back-and-forth lines, 7 cars on loops, 5 NPCs. No reactions, no events. |
| Growth too fast | Level cost starts at 120 XP. Chapter 1 alone gives ~420 XP, so you hit **level 4 and ~5 skill points in ~10 minutes**. |
| Flight comes too early | Flight costs 3 skill points, so you can fly before Chapter 2. That kills the city: no reason to run, climb or learn streets. |
| Endless free points | Side missions are repeatable and each gives a skill point, so the tree can be farmed to full. Choices stop mattering. |
| No clear tree | 19 nodes in one web, all open from level 1, gated only by points. There are no tiers, no milestones, no "next goal". |
| Money has little use | It only buys 19 cosmetics ($7,400 total). |
| Story is short and flat | 6 chapters (~40 min), each "go there, beat N enemies". Dialogue choices (Protector / Tactical) change nothing. |
| Open world has no purpose | Between missions there is nothing to do except repeat side missions. |

## 3. Pillars (what the game should feel like)

1. **Grow from street-level to city-legend.** You start running and punching; you end flying over a skyline you've earned.
2. **The city is alive and it's yours to protect.** Crowds, traffic and crime happen without you; how you act changes the city.
3. **Your build is your hero.** You can't max everything. Your choices show on your body and in how you fight.
4. **Play in 10-minute bites on a phone, or for an hour on a laptop.**

## 4. Story — proposed rework

Keep the cast and the Vektor Syndicate. Make it three acts (~3–4 hours), with choices that matter.

**Premise.** The Genesis lab blast didn't just make you. It seeded Genesis in dozens of people across the city. Voss's Vektor Syndicate is hunting these new "sparks" to harvest them. You're the first one awake.

- **Act 1 — Street Level (Brick Quarter, Harborfront).** No flight. You protect the neighbourhood, meet the cast, beat Sledge. Ends with you learning you're not the only spark.
- **Act 2 — Rising (Midtown, Rail Yard).** Flight unlocks as a **story moment** (a fall from a skyscraper, not a menu click). You recruit or fight other sparks. Krell falls. Twist: Dr. Thorne knew about the seeding and covered it up.
- **Act 3 — Apex (Meridian Green + the whole city).** Voss turns the city against meta-humans. Your reputation decides who stands with you in the finale.

**Make choices count.** Track two simple values: **Trust** (public opinion) and **Fear** (how criminals see you). Dialogue choices, collateral damage and how you finish bosses (arrest vs. crush) move them. They change NPC lines, which side missions appear, prices, and the ending (3 endings).

**Each chapter gets one twist on the format**: a chase, a defend-the-building, a stealth-ish rooftop approach, a rescue under a time limit, a boss you can't punch (only out-think).

**[YOU]** Tone: light and hopeful (Spider-Man) or darker (Invincible)? I recommend light with a sharp Act 2 turn.

## 5. City — alive, dense, broad

**Broad.** Grow the map to about **600 × 600 m** (≈15× today), same five districts plus two new ones (e.g. Old Port slums, Uptown estates). Each district has one **landmark tall enough to see from anywhere** (Midtown spire, harbour cranes, rail bridge, park dome) so you navigate by sight.

**Dense.** Build blocks from modular kits per district and draw them with instancing, so hundreds of buildings cost little on a phone. Fill streets: lamp posts, benches, kiosks, scaffolding, awnings, parked cars, billboards.

**Alive.**
- **Crowds in a bubble:** 120–250 pedestrians spawned around the player (more downtown, fewer at night), walking sidewalks and crossing at lights.
- **Traffic:** 30–50 cars following lanes with traffic lights; buses and trams on fixed routes.
- **Reactions:** people flee from fights, cheer when you win, take photos when you land nearby, honk when you stand on the road.
- **Day/night cycle** (one day ≈ 20 min): different crowds, crimes and music at night.
- **Ambient life:** buskers, vendors, construction workers, police patrols, news drones.

**With purpose — dynamic crime events.** Random events appear on the map: muggings, car chases, store robberies, building fires, hostage situations, Syndicate convoys. Short (1–3 min), give XP, money and Trust. This is the main reason to roam.

**District control.** Each district shows **Syndicate Control %**. Events, side missions and outposts lower it. At 0% the district is liberated: crime drops, a new safehouse and shop open, and NPCs change their lines. That gives the open world a visible goal.

**Destruction with consequences.** Smashing props still feels good, but heavy collateral damage near civilians lowers Trust. Saving civilians from debris raises it.

## 6. Progression — clear and slower

Three tracks, each with a different job:

| Track | Earned by | Buys | Feels like |
|---|---|---|---|
| **Hero Level** (1–30) | XP from everything | 1 Power Point per level | Steady growth |
| **Story Tiers** | Main chapters | Opens the next tier of the power tree + key powers (flight) | Milestones |
| **District Trust** | Events, liberation | Shops, gear, allies, safehouses | The city is yours |

**Power tree, tiered.** Same three branches (Juggernaut / Stratos / Solaris), laid out as clear tiers:

| Tier | Opens at | Example |
|---|---|---|
| I | Start | Strength, Resilience, Velocity, Capacitor, Conduit |
| II | Act 1 done + Lv 5 | Slam, Recovery, Flare, Mending, Super-jump / wall-run |
| III | Act 2 midpoint + Lv 12 | Teleport, Inferno, **Flight (story)**, synergies |
| IV (capstones) | Act 3 + Lv 20 + a challenge | Colossus, Quantum, Phoenix |

- About **40 points** available by level 30 against a tree costing ~60: **you finish one branch, half of another.** Builds matter.
- **Capstones need a challenge**, e.g. "Defeat 25 enemies with Seismic Slam".
- Free respec at safehouses, so experimenting doesn't hurt.
- The tree screen always shows **"Next unlock: …"** and the locked tiers greyed out, so the goal is clear.

**Pacing target.** Level 2 at ~8 min, Level 5 at end of Act 1 (~45 min), Level 15 end of Act 2, Level 25 at finale, 30 post-game. Formula: cost of next level ≈ `80 + 40 × level^1.4`; cut kill XP by ~half; repeatable missions give XP and money only, **never** points.

**Traversal ladder** (the city must be learned before you fly over it): run → sprint → super-jump → wall-run / climb → glide → flight (Act 2) → supersonic (Act 3).

**Money gets uses:** cosmetics, gear mods (small stat perks, 3 slots), safehouse upgrades, and funding rebuilds of damaged blocks (a Trust boost).

## 7. Moment-to-moment fun

- **Combat:** lock-on (tap-to-target on phone), perfect dodge with slow-motion, counters on telegraphed attacks, grab-and-throw (enemies, cars), environmental kills (dropping a billboard).
- **Enemy mix:** today 5 enemy types + 3 bosses. Add a healer/medic, a meta-human "spark" rival type, and Act 3 anti-meta units that disable one of your powers so you must switch styles.
- **Bosses:** 3 phases each, each phase changes the arena (Sledge breaks the pier, Krell's train moves, Voss lifts chunks of the park).
- **Game feel:** hit-stop, screen shake, impact rings, crowd cheers, landing craters, a combo meter that powers a super move.
- **Collectibles that teach the map:** rooftop Genesis shards (small permanent boosts), graffiti tags, lost-pet side stories.

## 8. Devices and controls

**[YOU]** Confirm targets. I recommend phone landscape **and** laptop (1440 × 900) as equal targets, phone portrait as playable but secondary.
- Phone: keep twin-stick; add tap-to-lock-on, auto-sprint, contextual "action" button (grab / rescue / talk).
- Laptop: WASD + mouse, number keys for powers.
- HUD text capped: one headline + one short line per block, details one tap away.

## 9. Models for Astra — shopping list

The slice is all code-built boxes. Priority order for 3D models:

1. **Hero** base body in 3 builds (slim / athletic / heavy), rigged, plus **one attachment model per power node** (the "appearance" text in the skill tree is already a ready-made brief: gauntlets, pauldrons, jetpack, wings, emitters, halo…).
2. **Civilians:** 8–10 body/outfit variants that can be recoloured.
3. **Enemies:** brawler, enforcer (with shield), sniper, drone, mech, medic, spark rival; **bosses** Sledge, Krell, Voss (2 forms).
4. **Named cast:** Marcus, Vance, Rosa, Thorne, Dev.
5. **Vehicles:** sedan, taxi, van, bus, tram, police car, Syndicate truck.
6. **Building kits per district** (modular walls, roofs, windows, storefronts) + 1 landmark each.
7. **Street props:** lamp, bench, hydrant, kiosk, billboard, scaffolding, crates, barriers.

**[YOU]** Does Astra deliver rigged + animated models (walk, run, punch, fly), or meshes only? That decides whether we need an animation source too. Low-poly (under ~5k triangles per character) keeps phones smooth.

## 10. Build plan (proposal)

| Phase | Goal | Contents |
|---|---|---|
| 0 · Foundations | Playable anywhere | GitHub Pages deploy, remove leftover AI Studio server bits, save versioning, phone + laptop check |
| 1 · Progression fix | Growth feels earned | New XP curve, tiered tree, story-gated flight, no SP from repeats, "next unlock" UI, traversal ladder (super-jump, wall-run) |
| 2 · Living city | City feels alive | Bigger map with instanced block kits, crowd bubble, traffic with lights, day/night, civilian reactions |
| 3 · Open-world loop | Reason to roam | Crime events, district control %, Trust/Fear, safehouses |
| 4 · Story Act 1 | First hour great | Rewrite chapters 1–3 with new formats and choices |
| 5 · Models | Swap in Astra assets | Loader pipeline, hero attachments per power |
| 6 · Acts 2–3 | Full game | Remaining chapters, bosses, endings, new enemy types |

Phases 1 and 2 can start now with placeholder art; models slot in at phase 5 without redoing systems.

## 11. Open questions **[YOU]**

1. Tone: light / dark / light with a dark turn?
2. Devices: phone landscape + laptop as equal targets?
3. Scope: aim for ~3–4 hours of story, or keep it shorter?
4. Name: "Apex Heroes" (repo) or "Apex Genesis" (in-game)?
5. Astra: rigged and animated, or meshes only?
