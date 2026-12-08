# Rift Rascals

[**Play Rift Rascals**](https://williamzxng.github.io/2d-moba/) · [Gameplay preview](#gameplay-preview)

Rift Rascals is a side-view, three-on-three arena game. Choose one of six heroes, escort droid waves down the two lanes of Mossbite Hollow, and break through the enemy defenses to destroy its core. You can play alongside and against bots or watch a full bot match from spectator mode.

**Stack** · Vanilla JavaScript and Canvas 2D for the game, HTML/CSS for the interface, Web Audio for sound, Node.js for local serving and tests, GitHub Pages for hosting.

## Controls

| Action | Input |
| --- | --- |
| Move, jump, or drop through a platform | A/D or left/right arrows, Space/W/up arrow, S/down arrow |
| Aim and use your hero’s kit | Mouse to aim. Left click for primary attack, right and middle click for the two skills |
| Recall and use the shop | Hold F to recall. Use the shop button or E at base |
| Inspect the field or match state | M for map, Tab for scoreboard, Esc to pause |
| Change the viewing mode | Choose **Watch** on the main menu for spectator mode. Press H in a match to toggle the recording view |

## How a match is built

1. **Set up the map and roster.** The original build discussion focused on making a two-lane platform arena where the jungle, shop, and lane pushes affect each other. Map platforms, shops, objectives, and the hero roster are data in `dist/data.js`. Hero kits and shop effects are separate modules so tuning an ability does not require changes to the canvas renderer.
2. **Update the match at 60 ticks per second.** The browser frame loop queues inputs and advances `Game.step` in fixed time steps. The simulation updates movement, projectiles, cooldowns, droids, and objectives. Human and bot inputs reach the same hero logic, so a balance change applies to both.
3. **Give bots useful decisions.** Bot logic chooses fights, routes, and opportunities to farm or push. Jungle camps and the quarry create alternatives to staying in lane. As droids and heroes advance, defenses and finally the core become the match’s win conditions.
4. **Draw the simulation separately.** Canvas draws layered vector hero poses and the arena. The HTML interface reads the current match for the shop, HUD, and spectator controls. The separation lets Node tests run bot matches without launching the renderer.

## Find your way around the code

| File | Responsibility |
| --- | --- |
| [dist/main.js](dist/main.js) | Browser input, fixed-step scheduler, HUD, and spectator controls |
| [dist/engine.js](dist/engine.js) and [collision.js](dist/collision.js) | Match state, entities, movement, combat, and collisions |
| [dist/data.js](dist/data.js), [kits.js](dist/kits.js), and [upgrade-catalog.js](dist/upgrade-catalog.js) | Map and roster, attacks and skills, and upgrade effects |
| [dist/bot-combat.js](dist/bot-combat.js) and [rotations.js](dist/rotations.js) | Bot tactics, targeting and rotation choices |
| [dist/scene.js](dist/scene.js) and [art.js](dist/art.js) | Canvas scene and visual assets |

## Run and check a change

Use Node.js 22 or newer. Run `npm run dev` from the repository root and open `http://127.0.0.1:4173/`. Run `npm test` separately for combat, objective, bot, upgrade, and input regressions.

The checked-in `dist/` directory is the app source and the deployable site. The [Pages workflow](.github/workflows/pages.yml) publishes it directly from `main`. For a gameplay change, test both a player-led game and an all-bot game, and confirm that destroying the core ends the match. The local Node server serves files. The match itself runs entirely in the browser.

## Gameplay preview

[![Rift Rascals gameplay preview](https://pbs.twimg.com/amplify_video_thumb/2123815498915938304/img/t24L5Bg5GXlfNuW1.jpg)](https://x.com/willz4400/status/2123817338877460663)

[Watch the original recording on X](https://x.com/willz4400/status/2123817338877460663).
