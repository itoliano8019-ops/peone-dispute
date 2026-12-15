# Peone Dispute

A dark-fantasy social 2.5D browser world.

This repository is being rebuilt from scratch on a modern stack:
- Node.js 24 and TypeScript
- Fastify HTTP API
- Socket.IO real-time transport
- MongoDB
- Vite and PixiJS browser client

The first milestone is the clean application foundation. Gameplay, accounts, character creation, and the world simulation will be implemented incrementally.

## Development

Requirements: Node.js 24.x, npm 10+, and MongoDB.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Open http://localhost:5173.

The API listens on http://localhost:3000 and exposes /health.

Never commit .env or credentials.
