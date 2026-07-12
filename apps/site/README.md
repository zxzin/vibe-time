# VibeTiming Site

The hosted edition of VibeTiming by Zinx: tiny pixel games for the moments while code is running.

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
npm install
npm run dev
npm run build
```

This starter does not use `wrangler.jsonc`.

## Shared game source

The monorepo owns the game source in `../../games/` and the arcade shell in `../../packages/arcade-core/`. Before development and production builds, `scripts/sync-arcade.mjs` runs the shared builder. The plugin and Site therefore ship the same games and controls.

## Useful Commands

- `npm run dev`: start local development
- `npm run build`: verify the vinext build output
- `npm test`: build and verify the rendered site shell and shared arcade asset

Scores are intentionally device-local. This version requires no account, D1 database, R2 storage, or external server.
