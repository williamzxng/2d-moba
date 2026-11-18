# Rift Rascals

An original browser platform MOBA demo: six playable characters, a 13,200-unit two-lane jungle arena, one human plus five bots, or an all-bot spectator match. Inspired by Awesomenauts' launch-era roles and readable side-view combat; all artwork, characters, icons and audio are original.

## Field operators

Zip the woodpecker, Inky the squid, Chomp the snapping turtle, Skip the river hare, Wick the comet pilot, and Piper the bat each have an original drawing and animated performance. The selector previews each operator’s idle, movement and weapon poses. The river station connects the canyon floor to the antenna deck by launch pads and maintenance platforms. Each operator has distinct weapon, ability and movement sounds. The speaker button mutes the effects.

The pose and color references include [a Pinterest character study](https://www.pinterest.com/pin/wander-over-yonder--506866133044367413/) and [the gesture sketches exhibited by Gallery Nucleus](https://www.gallerynucleus.com/detail/36569/).

The arena is 13,200 × 1,935 units. Zip travels from the shop to mid in about 20 seconds at base speed, including the lower route's cover jump; other heroes vary by speed. The upper lane is 1,015 units above the lower lane, and fewer than 45% of the upper span has a solid underside. Short islands, long open trusses, elevated grottos, tall launch shafts and a crown sanctuary open up the lower battlefield. Solid rock blocks movement and shots on every side; only teal, chevron-marked walkways allow upward passage and S-drop. All heroes can reach the crown.

Six health caches heal wounded heroes and respawn in 16–20 seconds. Two crown caches restore 420 health. Four neutral critters also reward health when defeated. Bots jump and advance when cover blocks their shots, and follow the expanded lane/launcher/drop routes. The fixed-step simulation catches up through ordinary rendering hitches so travel time remains consistent.

The camera centers the followed hero horizontally, including at both bases. The wider view shows twice the previous distance on each axis. Small jumps stay inside the vertical dead zone and launcher trips pan smoothly. The minimap tracks the same frame as the arena.

Press M for a paused route map showing terrain rules, launchers, caches, shops and objectives. The four-button action dock sits above segmented health, with the F recall switch beside it. Hero eliminations appear below the team portraits. While waiting to respawn, use the on-screen arrows or Left / Right to follow a living teammate. E opens Field Supply on the right at base. Each hero has two skill rows and a weapon row of their own, alongside a shared utility row. Hover or focus a card to inspect its effect, then click to buy. Choose up to three upgrades per row and buy two tiers of each. The clock and health bar stay anchored as the battle continues.

## The launch-style kits

The original cast now implements the launch roster's core mechanics, with demo-specific tuning and original visuals:

| Demo hero | Reference role | Primary | Skill I | Skill II | Movement |
|---|---|---|---|---|---|
| Zip | Sheriff Lonestar | Blaster | Three contact-detonated arcing dynamite sticks | Charging ram robot that pushes and absorbs shots | Double jump |
| Inky | Leon Chameleon | Sword | Aimed tentacle pull | Seven-second cloak and stationary decoy | High single jump |
| Chomp | Clunk | Heavy missiles | Healing bite | 1.5-second charged radial explosion, 180 self damage | Heavy single jump |
| Skip | Froggy G | Short water blaster | Aimed stun dash with brief invulnerability | Moving damaging tornado | High single jump |
| Wick | Yuri | Continuous laser that roots movement | Armed proximity mines | Following slow bubble | Toggle jetpack flight |
| Piper | Voltar | Healing-only ray | Three orbiting attack drones | Destructible six-second healing robot | Hold jump to slow falling |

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
| W / Space | Jump; Zip can jump twice. Wick toggles flight, then hold to rise; Piper holds to float. |
| S | Drop through teal walkways; bypass a launcher; descend while flying |
| Mouse | Aim |
| Left mouse | Hold primary; Piper aims at allies to heal |
| Right mouse | Skill I |
| Middle mouse | Skill II |
| F | Hold still 2.4 seconds to recall; damage interrupts |
| E (or Q) | Open or close Field Supply at the healing base |
| M | Paused route map |
| Tab | Hold scoreboard |
| Escape | Pause or close the current panel |
| H | Clean recording view |

Mouse buttons remain independent: holding left fire does not block right/middle skills. Brief clicks survive between simulation frames and focus loss clears held inputs.

Destroy the upper gate or both lower gates, then destroy the exposed core. Droids draw turret fire and strip its unescorted damage reduction. The mid-height Reed Market connects two creep camps. Its western catwalk leads to the Quarry King. Dodge the marked slam for a chance at 180 crystals for the finisher and 60 per teammate. The king returns 90 seconds after defeat. Collect crystals and buy upgrades at the Pit Stop.

## Recording

Use a landscape desktop window, ideally 1920×1080. Watch bots follows live farming, quarry contests and escorted pushes. A hero portrait or spectator arrow pins a view. Auto resumes automatic cuts. Teams keep their colors across cuts. H hides optional hints; fullscreen is available at top right. Use your normal screen recorder; the demo does not record or upload video.

## Implementation and validation

Dependency-free ES modules, Canvas 2D, fixed-step 60 Hz simulation, DOM HUD and synthesized Web Audio. Bots navigate solid cover, launch shafts, drop exits, combat, retreat, shopping and core routes. This is a local single-player demo without network multiplayer or match persistence. Only the mute preference is stored locally.

- engine.js: match state and AI; kits.js: six launch-style kits; collision.js: swept solid terrain and one-way surfaces.
- art.js: original articulated characters; world-art.js: environment and towers; kit-art.js: gadgets and ability effects; icons.js: illustrated SVG icons; team-art.js: silhouette outlines; base-art.js: shop and droids.
- scene.js: composition and health bars; map-guide.js: route overview; controls.js and camera.js: input/framing.
- Gameplay tests cover complete six-seed bot victories, all kits, simultaneous inputs, collision, camera, healing caches, shopping, the twenty-second lower-lane route, cover-aware AI and every character reaching the crown.
- tests/visual.html and tests/motion.html are developer visual sheets. Temporarily copy them into dist/ to inspect locally; they are excluded from the published game.

## References

No Awesomenauts sprites, textures or audio are shipped.

- [Ribbit IV topology](https://awesomenauts.fandom.com/wiki/Ribbit_IV) and [jump pads](https://awesomenauts.fandom.com/wiki/Jump_Pads).
- [Ronimo's early art direction](https://joostdevblog.blogspot.com/2012/05/awesomenauts-early-concept-art.html): rich scenery toned down to protect gameplay visibility.
- [Ronimo's animation workflow](https://joostdevblog.blogspot.com/2013/03/the-character-animation-workflow-for.html): articulated drawn parts, transforms and strong character outlines.
- Launch-era skills: [Lonestar](https://awesomenauts.fandom.com/wiki/Sheriff_Lonestar), [Leon](https://awesomenauts.fandom.com/wiki/Console/Leon_Chameleon), [Clunk](https://awesomenauts.fandom.com/wiki/Console/Clunk), [Froggy G](https://awesomenauts.fandom.com/wiki/Console/Froggy_G), [Yuri](https://awesomenauts.fandom.com/wiki/Console/Yuri/Skills), [Voltar](https://awesomenauts.fandom.com/wiki/Console/Voltar_the_Omniscient).
