# Holy D20

Starter monorepo for a browser-based, turn-based RPG.

## Stack

- React 19 + TypeScript + Vite
- PixiJS 8 for the interactive game canvas
- Colyseus 0.17 for authoritative multiplayer rooms
- npm workspaces for the web client, server, and shared message contracts

## Project structure

```text
holy-d20/
├── apps/
│   ├── web/       React login interface and PixiJS scene
│   └── server/    Colyseus server and authoritative room skeleton
└── packages/
    └── shared/    Transport-safe TypeScript contracts
```

## Start locally

```bash
npm install
npm run dev
```

- Web client: http://localhost:5173
- Game server: ws://localhost:2567
- Health check: http://localhost:2567/health

The login form is intentionally a frontend prototype. Authentication and persistence are not connected yet.

## Useful commands

```bash
npm run dev:web
npm run dev:server
npm run typecheck
npm run build
```

## Multiplayer boundary

The client should send commands such as `PLAYER_READY`, `MOVE_TOKEN`, and `END_TURN`. The Colyseus room validates those commands, mutates the canonical state, and synchronizes the result. Never let the browser directly author the final game state.

