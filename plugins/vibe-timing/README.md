# VibeTiming

An open pixel arcade by **Zinx**, built for the moments while code runs:

- **Bug Smash** — click the bugs before they vanish.
- **Stack Drop** — click or press Space to place each moving block.
- **Lane Dodge** — use Left/Right or click a lane to dodge falling blocks.
- **Flap Byte, Brick Break, Orbit Flip** — flying, bouncing, and one-button direction play.
- **Pulse Lock, Pixel Catch, Copy Lights** — timing, catching, and tiny memory rounds.
- **Hop Run, One Putt, Fuse Line** — jumping, aiming, and signal-fusing loops.

The installed plugin is a lightweight launcher skill. Mentioning VibeTiming opens the public arcade in Codex's side browser, so there is no local server setup, API key, or account. The game surface keeps play time, total score, recent runs, and per-game personal rankings in its local storage. No leaderboard data is sent to Zinx.

Version 1.2 adds visible in-round powerups across all twelve games. These rewards use the original controls and disappear at the end of the round; there is no currency, inventory, or account progression.

The repository still contains the dependency-free local MCP server for development and offline preview.

## Preview

```bash
node scripts/preview.cjs
```

Open `http://127.0.0.1:4173`.

## Plugin entry

Mention or invoke VibeTiming and choose `VibeTiming: Play`. The bundled skill opens the arcade immediately in Codex's in-app browser. If the user names a game, the skill opens that game directly.
