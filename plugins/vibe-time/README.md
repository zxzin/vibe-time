# Vibe Time

An open, dependency-free pixel arcade by **Zinx**, built for the moments while code runs:

- **Bug Smash** — click the bugs before they vanish.
- **Stack Drop** — click or press Space to place each moving block.
- **Lane Dodge** — use Left/Right or click a lane to dodge falling blocks.

Everything in this local build runs on the user's computer. The MCP server stores only best scores and total plays in `~/.vibe-time/progress.json`.

## Preview

```bash
node scripts/preview.cjs
```

Open `http://127.0.0.1:4173`.

## Plugin entry

Mention or invoke Vibe Time. Its bundled skill calls `open_arcade` immediately, and the plugin returns the interactive arcade as an MCP App resource.
