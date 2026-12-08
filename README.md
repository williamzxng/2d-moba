# Rift Rascals

[Play Rift Rascals](https://williamzxng.github.io/2d-moba/) · [Watch the demo clip on X](https://x.com/willz4400/status/2123817338877460663)

Pick one of six heroes and join a three-on-three battle in Mossbite Hollow. Escort your droids down either lane, break through the gates, and destroy the enemy core. Five bots fill out the teams. You can also spectate an all-bot match.

## How it works

A JavaScript simulation advances combat, movement, and collisions in fixed time steps. The renderer draws the side-view arena and follows your hero independently of that clock. `dist/engine.js` runs the match, and `dist/kits.js` defines what makes each hero play differently.

## Run locally

```sh
npm run dev
```
