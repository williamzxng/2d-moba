# Rift Rascals

An original desktop browser platform MOBA demo, inspired by the movement, lane pressure, and HUD arrangement of Awesomenauts. Six playable heroes, the two-lane Mossbite Hollow swamp, one human plus five local bots, or an all-bot spectator match.

## Wild Frontier — movement and clarity pass

The battlefield is now 8,400 world units wide, twice the previous width. Rook takes about 24 seconds to travel between shops without obstacles, up from about 12 seconds. Two long lanes, central jungle pockets and launchers preserve vertical traversal. The upper gate or both lower gates must fall before the enemy core becomes vulnerable. Droids descend through exit ledges, and upper-lane bots keep flanking after a core opens. Late waves strengthen and late respawns lengthen to allow decisive pushes across the expanded map.

The camera lets the hero move across a generous 38% horizontal and vertical dead zone. Normal jumps stay within the frame; launcher trips pan smoothly. Recall and spectator changes reset the camera immediately. Turrets are over three hero body heights, with updated collision volumes so low shots and melee still connect.

All scene artwork is original Canvas/SVG geometry: mint, coral and violet parallax trees, regional color palettes, reinforced terrain, bright walking edges, brass jungle machinery and detailed mechanical turrets. There is no generated background bitmap. Heroes use two-joint running legs, free-arm counter-swing, rising and falling poses, takeoff stretch, landing compression and dust, firing recoil, melee swings, and directional hit reactions. Existing distinct effects remain for all twelve abilities.

The compact HUD uses illustrated circular abilities at bottom center, segmented health, a small score/timer at top center, and the minimap and wallet at bottom right. The live shop is a left-side drawer with 24 separate illustrated item icons. Hover or focus an item to inspect it, then click to buy. The match continues while shopping; movement and combat inputs are suppressed until the drawer closes. Prices, two upgrade tiers, and three choices per row remain intact.

Mouse buttons are tracked independently with MouseEvent button masks. You can hold left mouse to fire and press right or middle mouse to cast, in any release order. E remains the keyboard alternative to middle mouse. Brief clicks survive between simulation ticks, and focus loss clears held inputs.

## Run locally

Requires Node.js 18+. No package installation or build is needed.

```sh
npm run dev
```

Open http://127.0.0.1:4173. Run `npm test` for simulation and regression checks. The complete static game lives in `dist/`; it can be hosted by any static web server.

## Play

| Control | Action |
|---|---|
| A / D | Move |
| W / Space | Jump; press again for double jump (Bront has one powerful jump) |
| S | Drop through elevated platforms / bypass a jump pad |
| Mouse | Aim |
| Left mouse | Hold to fire |
| Right mouse | Skill I |
| E / middle mouse | Skill II |
| F | Hold still for 2.4 seconds to recall; damage interrupts it |
| Q | Open shop at your base; closes the shop too |
| Tab | Hold for scoreboard |
| Escape | Pause / resume |
| H | Toggle clean recording view |

Destroy the upper gate or both lower gates, then destroy the exposed core. Droids absorb turret fire. Neutral jungle critters restore health when defeated. Crystals buy upgrades at your base. Choose three upgrades per row, each with two tiers. Healing and purchases are available at the Pit Stop building.

## The roster

- **Rook:** gunner; cluster grenade and knockback rocket. Double jump.
- **Vex:** assassin; stunning dash and area blade burst. Fast double jump.
- **Bront:** bruiser; launching ground smash and healing armor shield. High health and single jump.
- **Nova:** marksman; piercing rail shot and slowing stasis field. Long-range primary.
- **Mox:** engineer; deployable sentry and stunning shock orb.
- **Luma:** support; healing field and three timed starfall blasts.

## Recording

Use a landscape desktop window, ideally 1920×1080. Choose **Watch a match** for hands-free footage, switch the followed hero with the arrows or portrait buttons, then press **H** to hide control hints. Fullscreen is available in the upper-right controls. Press H again to restore controls. Use your normal screen recorder; this demo does not record or upload video. **Take control** switches from spectator mode to playing your chosen character.

## Implementation

Dependency-free JavaScript modules, Canvas 2D rendering, fixed-step 60 Hz local simulation, DOM menus and HUD, and original synthesized Web Audio music and effects. Bots use combat/retreat/shop rules, lane goals, jump-pad routes, and imperfect aiming. This is a local single-player demo; there is no network multiplayer, server simulation, account system, or match persistence. Only the mute preference is stored locally.

`engine.js` is independent of the browser and covered by complete-match simulation tests. `art.js` contains the hero rigs; `icons.js` contains the original illustrated SVG icons. `world-art.js` draws the environment and structures; `scene.js` composes the scene, health bars, projectiles and effects. `controls.js` and `camera.js` isolate input and camera behavior for regression checks. `audio.js` synthesizes the original soundtrack and effects. `tests/visual.html` is a developer contact sheet for inspecting all twelve abilities at wind-up, release and impact; `tests/motion.html` reviews every hero across six motion states. Temporarily serve these pages in `dist/` to use them locally.

## Visual references

References informed visual hierarchy and map topology. No Awesomenauts art, map textures, sprites, or audio are shipped in this demo.

- [Ribbit gameplay screenshot](https://upload.wikimedia.org/wikipedia/commons/5/59/Awesomenauts_-_Screenshot_09.jpg): quiet swamp silhouettes, cream walking edges, bright characters and effects.
- [Map descriptions](https://awesomenauts.fandom.com/wiki/Maps): shorter upper lane, central jungle, compact vertical traversal.
- [Jump pads](https://awesomenauts.fandom.com/wiki/Jump_Pads): central vertical route between the lanes.
- [Shop mechanics](https://awesomenauts.fandom.com/wiki/Zork%27s_Mega_Shop): upgrades purchased at the healing base.

Validation: all six fixed-seed bot matches reach a destroyed-core victory on the expanded map (approximately 6–21 minutes). The regression limit is 25 minutes to accommodate the doubled travel distance.
