# Peone Dispute

A dark-fantasy social 2.5D browser world.

Peone Dispute is rebuilding the gameplay foundation of the official Pixel Horse custom-server source while modernizing the runtime and client stack.

## Stack

- Node.js 24 and TypeScript
- Fastify HTTP API
- Socket.IO real-time transport
- MongoDB Node.js driver 7.x
- Vite and PixiJS browser client

## Pixel Horse foundation

The port preserves the important architecture: server-authoritative world simulation, maps, entities, and fixed-rate world updates. The legacy Angular/Webpack/Gulp toolchain is not carried forward.

See [the porting notes](docs/PIXEL_HORSE_PORT.md) and [the upstream code license notice](LICENSES/PIXEL_HORSE_CODE_LICENSE.txt).

Pixel Horse art and music are separately licensed CC BY-NC 4.0 and are not included in this repository.

## Current milestone

- Fastify API with `/health`
- MongoDB connection and ping check
- Socket.IO realtime connection
- Server-owned world and map model
- Fixed-step world simulation at 10 ticks per second
- World snapshot over HTTP and Socket.IO
- Vite browser client with PixiJS preview

## Windows development

Requirements: Node.js 24.x, npm 10+, and MongoDB.

In PowerShell, from the repository folder:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Open http://localhost:5173.

The API listens on http://localhost:3000. The health endpoint is http://localhost:3000/health and the current world snapshot is http://localhost:3000/api/world.

Never commit `.env` or credentials.
