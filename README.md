# Rift Rascals

An original desktop browser platform MOBA demo, inspired by the movement, lane pressure, and HUD arrangement of Awesomenauts. Six playable heroes, the two-lane Mossbite Hollow swamp, one human plus five local bots, or an all-bot spectator match.

## Cartoon Cut — visual overhaul

The original generated panorama has been removed. All scene artwork is now original Canvas/SVG geometry: muted parallax tree silhouettes, dark chunky terrain, and continuous cream-colored walking edges. The camera is approximately 34% closer at 1280×720. Heroes have stronger proportions, gates and cores are larger, and the base shop is a full cartoon garage with a shopkeeper.

Mossbite Hollow takes its route relationships from Ribbit IV: a shorter upper lane, a longer lower lane, two central jungle pockets and a central bottom-to-top launcher. Each team has one upper gate and two lower gates. Destroy the upper gate **or both lower gates** to expose the enemy core. Hold S while crossing a launcher to stay in the lower lane. Droid waves gradually strengthen and begin deploying regular siege units after three minutes.

Every ability has a brief cast wind-up and a distinct animated effect: grenade toss and jagged blast, rocket exhaust and recoil, dash afterimages, spinning blades, a ground spike wave, armor plates, a rail flash, a stasis lattice, an unfolding sentry, lightning arcs, healing motes, and telegraphed falling stars. Damage numbers are limited to your combat and combined when hits arrive together; healthy minions have no overhead bar.

The shop uses larger icon tiles, clear prices and two tier bars. Hover or focus an item for its explanation in the detail panel, then click to buy. The shop pauses the match.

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

`engine.js` is independent of the browser and covered by complete-match simulation tests. `art.js` contains original hero animation and icon artwork. `scene.js` draws the environment, structures, characters, projectiles, and ability effects. `audio.js` synthesizes the original soundtrack and effects. `tests/visual.html` is a developer contact sheet for inspecting all twelve abilities at wind-up, release and impact; temporarily serve it in `dist/` to use it locally.

## Visual references

References informed visual hierarchy and map topology. No Awesomenauts art, map textures, sprites, or audio are shipped in this demo.

- [Ribbit gameplay screenshot](https://upload.wikimedia.org/wikipedia/commons/5/59/Awesomenauts_-_Screenshot_09.jpg): quiet swamp silhouettes, cream walking edges, bright characters and effects.
- [Map descriptions](https://awesomenauts.fandom.com/wiki/Maps): shorter upper lane, central jungle, compact vertical traversal.
- [Jump pads](https://awesomenauts.fandom.com/wiki/Jump_Pads): central vertical route between the lanes.
- [Shop mechanics](https://awesomenauts.fandom.com/wiki/Zork%27s_Mega_Shop): upgrades purchased at the healing base.
