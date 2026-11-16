# Rift Rascals

An original desktop browser platform MOBA demo, inspired by the movement, lane pressure, and HUD arrangement of Awesomenauts. Six playable heroes, a two-lane alien foundry, one human plus five local bots, or an all-bot spectator match.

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
| S | Drop through elevated platforms |
| Mouse | Aim |
| Left mouse | Hold to fire |
| Right mouse | Skill I |
| E / middle mouse | Skill II |
| F | Hold still for 2.4 seconds to recall; damage interrupts it |
| Q | Open shop at your base; closes the shop too |
| Tab | Hold for scoreboard |
| Escape | Pause / resume |
| H | Toggle clean recording view |

Destroy either enemy turret to expose their core, then destroy the core. Droids absorb turret fire. Neutral jungle critters restore health when defeated. Crystals buy upgrades at your base. Choose three upgrades per row, each with two tiers. Shopping pauses this local demo.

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

`engine.js` is independent of the browser and covered by complete-match simulation tests. `art.js` contains original procedural animated hero, structure, map, effect, and icon artwork. `audio.js` synthesizes the original soundtrack and effects. The background is a generated original illustration; details below.

## Background art provenance

Asset: `dist/assets/verdant-foundry.png` (1672×941). Generated with the built-in Image Generation tool; no game assets were copied from Awesomenauts. Final prompt:

> Use case: stylized-concept. Asset type: finished panoramic background painting for an original 2D side-scrolling platform battle game, Rift Rascals. Primary request: a lush alien jungle canyon around an ancient industrial foundry, featuring a monumental distant amber reactor ring, floating rocky islands, turquoise vegetation, purple mist, thin distant waterfalls, a warm peach and amber sunset sky and a distant planet. Style: polished original Saturday-morning cartoon, premium hand-painted 2D game environment with bold appealing shapes, atmospheric painterly depth and soft distant contrast. Composition: very wide 16:9 panoramic side-view, layered scenic backdrop with open space across middle for gameplay, detailed environment pushed into distance, no strong foreground objects. Backdrop only behind separate playable foreground. Lighting: warm luminous sunset against cool teal jungle, subtle amber reactor glow, adventurous inviting mood. Constraints: NO characters, NO people, NO creatures, NO UI, NO text or lettering, NO logos, NO watermark, NO foreground playable platforms. Not a screenshot, just the background art.
