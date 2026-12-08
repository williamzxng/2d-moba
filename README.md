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

## Build process

I wanted a small side-scrolling MOBA where the systems affect each other. The map puts two lanes around a jungle, with six hero kits and a shop that changes what the heroes can do. Bots can farm camps, buy upgrades and rejoin droid waves to push the enemy defences.

The browser advances the match at 60 ticks per second. Human and bot inputs reach the same hero logic. Canvas draws the arena and layered hero poses from the match state, while the interface reads that same state for the shop and spectator view.

## What I learned

I learned why it's useful to keep match rules separate from rendering. I can follow a combat or shop change through a bot match without needing to draw it. It also made the trade-offs easier to see: an upgrade affects a hero's attack, how a bot uses it, and which objectives the team can contest.

## Gameplay preview

https://github.com/user-attachments/assets/284ceca7-237a-4db2-b164-750697f1ed71
