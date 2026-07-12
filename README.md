# VibeTiming

**Tiny pixel games while your code runs.**

VibeTiming is an open mini-game platform for the Codex side panel, developed by **Zinx**. Every game is intentionally small: one primary input, one obvious goal, and a round short enough to fit between a prompt and a finished coding task.

## Play

- **Bug Smash** — click fast, build an in-round combo.
- **Stack Drop** — one-button timing with perfect-drop bonuses.
- **Lane Dodge** — move left or right as the speed rises.
- **Flap Byte** — one-button flying through shrinking gaps.
- **Brick Break** — slide the paddle and clear each wall.
- **Orbit Flip** — reverse direction to catch green and dodge red.
- **Pulse Lock** — stop a moving pulse inside the target zone.
- **Pixel Catch** — move a tray under falling RGBW pixels.
- **Copy Lights** — replay an ever-growing color pattern.
- **Hop Run** — jump over an accelerating stream of blocks.
- **One Putt** — stop the aim line on the hole.
- **Fuse Line** — join two signals at the center.

No accounts, ads, loot boxes, daily streak pressure, or paid randomness.

The built-in personal leaderboard tracks play time, completed rounds, total score, recent runs, and per-game top scores locally. No gameplay data leaves the computer.

## Repository

```text
apps/site/              ChatGPT Sites edition
plugins/vibe-timing/      Codex plugin and local MCP app
packages/arcade-core/   Shared arcade shell and runtime
games/                  Independently contributed games
scripts/                Build and validation tools
```

## Develop

```bash
npm test
node plugins/vibe-timing/scripts/preview.cjs
```

Open `http://127.0.0.1:4173`.

## Install in Codex

```bash
codex plugin marketplace add zxzin/vibe-time
codex plugin add vibe-timing@vibe-timing-zinx
```

Then start a new Codex task and mention `@VibeTiming`.

## Contribute a game

Fork the repository, copy `games/_template`, keep the game within the contribution limits, and open a pull request. Contributors never need direct write access to this repository.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [GAME_GUIDELINES.md](GAME_GUIDELINES.md) before building.

## Author

VibeTiming is developed and maintained by **Zinx**. Community games retain their contributor credit in each `game.json`.

## License

MIT. See [LICENSE](LICENSE).
