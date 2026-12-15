# Pixel Horse foundation port

## Upstream examined

- Repository: https://github.com/scottoss/pixel.horse
- The upstream README describes it as the official Pixel Horse custom-server source.
- The upstream code license is public domain (see `LICENSES/PIXEL_HORSE_CODE_LICENSE.txt`).
- Art and music are separately licensed CC BY-NC 4.0. They are intentionally excluded from this repository.

## What we are preserving

The useful game architecture is more important than the old framework:

1. **Authoritative world simulation** — the server owns player positions, entities, maps and world updates.
2. **World and map separation** — a world contains multiple maps; maps own their tiles, spawn points and entities.
3. **Entity model** — entities have stable IDs, types, positions, state and flags rather than being arbitrary client-side sprites.
4. **Fixed-rate simulation** — game state advances on a controlled server tick; clients receive updates instead of deciding authoritative positions.
5. **Spatial streaming** — the original uses regions to limit updates to nearby clients. We will reintroduce region/chunk subscriptions after the first working world.
6. **Client rendering is separate** — rendering and camera/projection stay in the browser; the server sends game state.

## What must be modernized

The upstream source targets an obsolete Node.js 9 / Angular 8 / Webpack 4 era and depends on packages such as node-sass 4, TypeScript 3 and an older MongoDB stack. It must not be copied wholesale and expected to run on Node.js 24.

Peone Dispute keeps the gameplay architecture but uses:
- Node.js 24 and current TypeScript
- Fastify for HTTP endpoints
- Socket.IO for realtime transport
- MongoDB Node.js driver 7.x
- Vite and PixiJS for the browser client

## Porting rules

- Port gameplay concepts and algorithms in small, testable modules.
- Do not carry over Angular, Webpack 4, Gulp, node-sass, old server startup scripts or old lockfiles.
- Do not copy upstream art/music into the public Peone Dispute repository without separate permission. CC BY-NC 4.0 is non-commercial and is not interchangeable with the code's public-domain dedication.
- Keep the server authoritative for movement, collisions, chat and shared interactions.
- Keep the client responsible for input, camera, rendering, UI and prediction/interpolation.

## First port milestone

The first implementation milestone is a clean world model:
- world registry and map lifecycle
- map dimensions, spawn points and tile storage
- stable entity IDs and serializable entity state
- fixed-step server simulation
- Socket.IO events layered on top of the simulation

Accounts, character editor, social actions, region streaming, persistence and map editor follow after the world loop is running.
