# VibeTiming Leaderboards

## Shipped: personal leaderboard

VibeTiming keeps a versioned local progress record with:

- total play time, completed rounds, and total score;
- best score and aggregate stats for every game;
- the five best runs for each game;
- the latest 120 completed runs, including score, duration, and completion time.

The browser build and installed launcher experience store this in `localStorage`. The optional local-development MCP server can also merge it into `~/.vibe-timing/progress.json`. Run IDs make repeated saves idempotent, and old `best + plays` or `~/.vibe-time` saves migrate automatically.

Scores from different games are never compared directly. Every game has its own personal ranking because their scoring scales are different.

## Optional later release: global leaderboard

A real global leaderboard requires a deployed service. The bundled plugin cannot discover or rank other users while remaining fully local.

The smallest viable public service is:

1. an HTTPS API deployed with the public Site;
2. a small database for anonymous player IDs, game versions, runs, and seasons;
3. `POST /v1/runs` for score submission;
4. `GET /v1/leaderboards/:game` for ranked results;
5. per-IP and per-player rate limits, score bounds, replay timestamps, and game-version checks;
6. explicit opt-in before any score or anonymous identifier leaves the computer.

Client-side games cannot provide tournament-grade anti-cheat. A public VibeTiming board should be positioned as a casual community ranking. Stronger integrity would require deterministic replay validation or server-authoritative game simulation, which conflicts with the lightweight one-file game format.

When a public endpoint exists, the plugin must add that origin to `openai/widgetCSP.connect_domains`. Until then the shipped UI labels the leaderboard `LOCAL` and performs no network requests.
