# Apex Genesis — Model Brief for Astra

Low-poly stylized superhero city game, mobile (phone/tablet, WebGL via three.js). Light, bright, comic tone.
Read only this file. Do batches in order; stop after each batch for review.

**Status:** Batch 1 (hero) ✅ received and running in the game. **Next: Batch 2, then 3 → 6.** Textures come with each batch (see Textures).

## Tools you may use
- **Blender MCP** (github.com/ahujasid/blender-mcp) to build, rig and export.
- **Polyfork** (polyfork.dev, free GLB models, mesh files CC BY 4.0) as a starting point for vehicles, props and city pieces. Restyle to our colours and budgets. List every one used in `models/CREDITS.md` (name, link, licence).
- **TRELLIS.2** only for rough blockouts; always retopologise to the triangle budget.
- Must be allowed for commercial use. No ripped or trademarked assets.

## Rules (all models)
- Format: `.glb` (glTF 2.0), embedded textures, one file per model.
- Scale: 1 unit = 1 m. Adult human ≈ 1.8 m. Origin at feet center. Faces **+Z**. Y up.
- Style: flat/low-poly, simple shapes, bold colours, no photo textures. One 1024² texture atlas max per model (512² for props).
- Budgets (triangles): hero 6k · cast/boss 5k · enemy 3k · civilian 2k · vehicle 2.5k · building module 500 · prop 300.
- Characters: one **shared humanoid skeleton** (Mixamo bone names) so all animations retarget. Max 4 bone influences.
- Animations: inside the `.glb`, clip names exactly as listed, 30 fps, loops seamless.
- Recolour: keep main/secondary/accent on separate materials named `primary`, `secondary`, `accent` (the game tints them).
- Output path: `public/models/<folder>/<file>.glb`.

## Animation sets
- **BASE** (all humans): `idle`, `walk`, `run`, `hit`, `death`
- **CIV**: BASE + `flee`, `cheer`, `phone_film`, `cower`, `talk`
- **FIGHT** (enemies): BASE + `attack`, `attack_heavy`, `stagger`, `knockdown`, `getup`
- **HERO**: BASE + `sprint`, `jump`, `fall`, `land`, `wall_run`, `glide`, `fly_idle`, `fly_fwd`, `punch_1`, `punch_2`, `punch_3`, `dodge`, `slam`, `cast_flare`, `cast_heal`, `teleport`, `grab`, `throw`, `stagger`, `knockdown`, `getup`, `victory`

## Batch 1 — Hero (highest priority)
| File | Description | Anims |
|---|---|---|
| hero/hero_slim.glb | Lean build | HERO |
| hero/hero_athletic.glb | Medium build | HERO |
| hero/hero_heavy.glb | Broad build | HERO |

Each hero file holds two outfit meshes on the same skeleton; the game shows one:
- `outfit_courier`: street clothes before the powers (hoodie, jeans, sneakers, courier bag, cap). Used in the opening scene.
- `outfit_suit`: plain hero bodysuit (base for power attachments).
Also add `carry` (walk holding a parcel) to the HERO set.

Power attachments — static meshes, no animation, fitted to `hero_athletic`. Origin at the bone's pivot; the game parents them to that bone. Paired parts (hands, feet, shoulders, arms) = two nodes named `_l` and `_r` in one file:
| File | Bone | Look |
|---|---|---|
| hero/att_gauntlets.glb | hands | Metal gauntlets, glowing knuckles |
| hero/att_collar.glb | spine2 | Hex-plate collar + chest trim |
| hero/att_pauldrons.glb | shoulders | Heavy pauldrons with vents |
| hero/att_exoframe.glb | spine | Muscular exo-frame, glowing ribs |
| hero/att_titan_reactors.glb | shoulders | Twin shoulder reactor cores |
| hero/att_ankle_fins.glb | feet | Ankle thrusters, calf fins |
| hero/att_conduits.glb | arms | Glowing lines on arms/torso |
| hero/att_jetpack.glb | spine2 | Twin-nozzle jetpack |
| hero/att_wings_aero.glb | spine2 | Swept metal wings |
| hero/att_phase_blades.glb | spine2 | Floating blades behind shoulders |
| hero/att_visor.glb | head | Glowing visor band |
| hero/att_flare_orbs.glb | spine2 | 2 floating fire orbs |
| hero/att_ember_wings.glb | spine2 | Fire-energy wings |
| hero/att_shards.glb | spine | Orbiting green crystal shards |
| hero/att_halo.glb | head | Radiant crown halo |

## Textures
- Stylised, flat-shaded, bold colours. PNG, power-of-two, embedded in the `.glb`.
- Tileable ground set in `textures/` (512², seamless): `road`, `road_lines`, `sidewalk`, `brick_paving`, `grass`, `dock_planks`, `rail_gravel`, `velvet_tiles`.
- City kits: one 1024² atlas **per district** shared by all its pieces; windows on a separate material named `windows` (the game makes them glow at night).
- Characters: keep `primary` / `secondary` / `accent` materials plain white-ish so the game can tint them.

## Breakable things (physics)
The game has real physics. For every breakable prop and vehicle also ship `<name>_broken.glb`: the same object pre-cut into 4–8 chunks, each a separate node named `chunk_1…chunk_8`, origin at the chunk's centre. The game throws the chunks around.

## Batch 2 — Enemies and bosses
| File | Description | Anims |
|---|---|---|
| enemies/thug.glb | Street thug, hoodie, bat | FIGHT |
| enemies/brawler.glb | Syndicate brawler, shock baton | FIGHT |
| enemies/enforcer.glb | Armoured, big front shield | FIGHT + `block` |
| enemies/sniper.glb | Visor, long rifle | FIGHT + `aim` |
| enemies/medic.glb | Backpack healer | FIGHT + `heal` |
| enemies/mobster.glb | Suit, tommy-style gun (Velvet Row) | FIGHT |
| enemies/spark.glb | Rival meta-human, energy cracks | FIGHT + `cast` |
| enemies/drone.glb | Hover drone, 1 m | `idle`, `move`, `shoot`, `death` |
| enemies/mech.glb | 3.5 m walker | `idle`, `walk`, `attack`, `stagger`, `death` |
| bosses/sledge.glb | Huge brute, hydraulic hammer | FIGHT + `slam`, `roar` |
| bosses/krell.glb | Armoured warden, chains | FIGHT + `chain_pull`, `roar` |
| bosses/voss.glb | Sleek director, energy suit | FIGHT + `cast`, `levitate`, `roar` |
| bosses/voss_apex.glb | Voss transformed, 3 m | FIGHT + `cast`, `levitate`, `roar` |

## Batch 3 — People
| File | Description | Anims |
|---|---|---|
| people/civ_01.glb … civ_10.glb | Mixed ages, body types and outfits (casual, office, worker, jogger, elder) | CIV |
| people/marcus.glb | Store owner, apron | CIV |
| people/vance.glb | Police captain | CIV |
| people/rosa.glb | Dockmaster, hi-vis | CIV |
| people/thorne.glb | Scientist, lab coat | CIV |
| people/dev.glb | Rail engineer, hard hat | CIV |

## Batch 4 — Vehicles (no skeleton; wheels as separate nodes `wheel_fl/fr/rl/rr`)
sedan, taxi, van, bus, police_car, syndicate_truck, armoured_truck, sports_car → `vehicles/<name>.glb`. Destroyed variant: `vehicles/<name>_wreck.glb`.

## Batch 5 — City kits (modular, snap on a 4 m grid, no animation)
Per district, in `city/<district>/`: `wall`, `wall_window`, `storefront`, `corner`, `roof`, `roof_edge`, `door`, plus one landmark.
| District | Look | Landmark |
|---|---|---|
| brick | Brownstones, fire escapes | Water tower |
| green | Park pavilions, terraces | Glass dome |
| harbor | Warehouses, timber | Container crane |
| rail | Steel sheds, brick depots | Rail bridge |
| midtown | Glass towers | Spire tower (150 m) |
| velvet | Neon clubs, casino | Casino sign tower |

## Batch 6 — Props (in `props/`)
lamp, bench, hydrant, kiosk, billboard, scaffolding, crate, barrier, traffic_light, bus_stop, tree, planter, trash_bin, atm. Breakable ones also as `<name>_broken.glb`.
