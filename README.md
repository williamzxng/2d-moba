# Rift Rascals

An original browser platform MOBA demo: six playable characters, an 8,400-unit two-lane jungle arena, one human plus five bots, or an all-bot spectator match. Inspired by Awesomenauts' launch-era roles and readable side-view combat; all artwork, characters, icons and audio are original.

## Wild Frontier 04

Six newly drawn curved character rigs have expressive faces, asymmetric costumes, articulated running legs, jump/landing poses, recoil, cast gestures and directional hit reactions. Cel-shaded Canvas artwork replaces basic geometric bodies. The world uses sculpted rock banks, tangled roots, flowering circular ruins, a central waterfall, honey/sage western scenery and orchid/coral eastern scenery. Dark character outlines and restrained scenery keep attacks readable.

The expanded topology includes two lanes, cover steps, two jungle grottos, five launch shafts, two crown stepping platforms and an upper health sanctuary. Solid rock blocks movement and shots on every side. Only thin teal walkways with downward chevrons allow upward passage and S-drop. Six health caches heal wounded heroes and respawn in 16–20 seconds; two crown caches restore 420 health. Four neutral critters also reward health when defeated. Every character can reach the crown using their own movement kit.

The camera biases the controlled blue-team hero left of center, leaving room ahead into the lane, with a horizontal dead zone, generous vertical slack and eased follow. The red spectator view mirrors this. Recall and spectator changes reframe immediately; world edges clamp the camera.

Press M for a paused route map showing terrain rules, launchers, caches, shops and objectives. The compact HUD retains circular illustrated abilities, segmented health, top-center timer and bottom-right minimap. Q opens the left-side shop at base: 24 individual illustrated upgrades, two tiers and three choices per row. The battle continues while shopping.

## The launch-style kits

The original cast now implements the launch roster's core mechanics, with demo-specific tuning and original visuals:

| Demo hero | Reference role | Primary | Skill I | Skill II | Movement |
|---|---|---|---|---|---|
| Rook | Sheriff Lonestar | Blaster | Three timed arcing dynamite sticks | Charging bull that pushes and absorbs shots | Double jump |
| Vex | Leon Chameleon | Sword | Aimed tongue pull | Seven-second cloak and stationary decoy | High single jump |
| Bront | Clunk | Heavy missiles | Healing bite | 1.5-second charged radial explosion, 180 self damage | Heavy single jump |
| Nova | Froggy G | Short water blaster | Aimed stun dash with brief invulnerability | Moving damaging tornado | High single jump |
| Mox | Yuri | Continuous laser that roots movement | Armed proximity mines | Following slow bubble | Toggle jetpack flight |
| Luma | Voltar | Healing-only ray | Three orbiting attack drones | Destructible six-second healing robot | Hold jump to slow falling |

Balance values, upgrade interactions and artwork are adapted for this demo. Baseline cloak decoys stay stationary, Voltar-style primary only heals, the healing robot heals continuously, and the time bubble slows enemies. The demo does not claim exact historical balance or pixel-identical map geometry.

## Run locally

Requires Node.js 18+. No dependency installation or build step is needed.

~~~sh
npm run dev
npm test
~~~

Open http://127.0.0.1:4173. The static game is entirely in dist/ and works on a static host.

## Controls

| Control | Action |
|---|---|
| A / D | Move |
| W / Space | Jump; Rook can jump twice. Mox toggles flight, then hold to rise; Luma holds to float. |
| S | Drop through teal walkways; bypass a launcher; descend while flying |
| Mouse | Aim |
| Left mouse | Hold primary; Luma aims at allies to heal |
| Right mouse | Skill I |
| E / middle mouse | Skill II |
| F | Hold still 2.4 seconds to recall; damage interrupts |
| Q | Shop at the healing base |
| M | Paused route map |
| Tab | Hold scoreboard |
| Escape | Pause or close the current panel |
| H | Clean recording view |

Mouse buttons remain independent: holding left fire does not block right/middle skills. Brief clicks survive between simulation frames and focus loss clears held inputs.

Destroy the upper gate or both lower gates, then destroy the exposed core. Droids draw turret fire. Collect crystals and buy upgrades at the Pit Stop.

## Recording

Use a landscape desktop window, ideally 1920×1080. Watch a match gives hands-free footage. Change followed hero with the spectator arrows, or take control of your chosen character. H hides optional hints; fullscreen is available at top right. Use your normal screen recorder; the demo does not record or upload video.

## Implementation and validation

Dependency-free ES modules, Canvas 2D, fixed-step 60 Hz simulation, DOM HUD and synthesized Web Audio. Bots navigate solid cover, launch shafts, drop exits, combat, retreat, shopping and core routes. This is a local single-player demo without network multiplayer or match persistence. Only the mute preference is stored locally.

- engine.js: match state and AI; kits.js: six launch-style kits; collision.js: swept solid terrain and one-way surfaces.
- art.js: original articulated characters; world-art.js: environment and towers; kit-art.js: gadgets and ability effects; icons.js: illustrated SVG icons.
- scene.js: composition and health bars; map-guide.js: route overview; controls.js and camera.js: input/framing.
- Tests cover complete six-seed bot victories, all kits, simultaneous inputs, collision, camera, healing caches, shopping and every character reaching the crown.
- tests/visual.html and tests/motion.html are developer visual sheets. Temporarily copy them into dist/ to inspect locally; they are excluded from the published game.

## References

No Awesomenauts sprites, textures or audio are shipped.

- [Ribbit IV topology](https://awesomenauts.fandom.com/wiki/Ribbit_IV) and [jump pads](https://awesomenauts.fandom.com/wiki/Jump_Pads).
- [Ronimo's early art direction](https://joostdevblog.blogspot.com/2012/05/awesomenauts-early-concept-art.html): rich scenery toned down to protect gameplay visibility.
- [Ronimo's animation workflow](https://joostdevblog.blogspot.com/2013/03/the-character-animation-workflow-for.html): articulated drawn parts, transforms and strong character outlines.
- Launch-era skills: [Lonestar](https://awesomenauts.fandom.com/wiki/Sheriff_Lonestar), [Leon](https://awesomenauts.fandom.com/wiki/Console/Leon_Chameleon), [Clunk](https://awesomenauts.fandom.com/wiki/Console/Clunk), [Froggy G](https://awesomenauts.fandom.com/wiki/Console/Froggy_G), [Yuri](https://awesomenauts.fandom.com/wiki/Console/Yuri/Skills), [Voltar](https://awesomenauts.fandom.com/wiki/Console/Voltar_the_Omniscient).
