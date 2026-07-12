# VibeTiming

An open, dependency-free pixel arcade by **Zinx**, built for the moments while code runs:

- **Bug Smash** — click the bugs before they vanish.
- **Stack Drop** — click or press Space to place each moving block.
- **Lane Dodge** — use Left/Right or click a lane to dodge falling blocks.
- **Flap Byte, Brick Break, Orbit Flip** — flying, bouncing, and one-button direction play.
- **Pulse Lock, Pixel Catch, Copy Lights** — timing, catching, and tiny memory rounds.
- **Hop Run, One Putt, Fuse Line** — jumping, aiming, and signal-fusing loops.

Everything in this local build runs on the user's computer. The MCP server stores play time, total score, recent runs, and per-game personal rankings in `~/.vibe-timing/progress.json`. Existing `~/.vibe-time` progress migrates automatically. No leaderboard data is sent to a public service.

## Preview

```bash
node scripts/preview.cjs
```

Open `http://127.0.0.1:4173`.

## Plugin entry

Mention or invoke VibeTiming. Its bundled skill calls `open_arcade` immediately, and the plugin returns the interactive arcade as an MCP App resource.
