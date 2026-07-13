# VibeTiming

**Tiny pixel games while your code runs. Built by Zinx.**

[Play now](https://coding-breaks-arcade.zinxoory.chatgpt.site) — no account or installation.

## Install in Codex

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/zxzin/vibe-timing/main/install.sh | sh
```

Windows PowerShell:

```powershell
irm https://raw.githubusercontent.com/zxzin/vibe-timing/main/install.ps1 | iex
```

Start a new Codex task, type `@VibeTiming`, and choose `VibeTiming: Play`. That is the whole flow.

The installer only runs the official Codex plugin commands shown in [Manual install](#manual-install). Re-run it whenever you want the newest plugin version.

VibeTiming is an open mini-game platform for the Codex side panel. Every game has one primary input, one obvious goal, and a round short enough to fit between a prompt and a finished coding task.

## Play

- **Bug Smash** — build combos and grab dropped time chips.
- **Stack Drop** — land boost blocks that widen the next drop.
- **Lane Dodge** — collect a shield capsule that blocks one crash.
- **Flap Byte** — fly through gates and catch temporary glide bytes.
- **Brick Break** — catch WIDE, SLOW, and FIRE drops from broken bricks.
- **Orbit Flip** — collect blue shield orbs before touching red.
- **Pulse Lock** — hit rare charge cells for bonus time and slow motion.
- **Pixel Catch** — catch magnet drops that pull pixels toward the tray.
- **Copy Lights** — react to a timed power light after memory rounds.
- **Hop Run** — collect three bytes to build a one-hit shield.
- **One Putt** — sink powered holes to earn an extra shot.
- **Fuse Line** — fuse narrow charged cores for time and bonus points.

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

## Manual install

```bash
codex plugin marketplace add zxzin/vibe-timing --ref main
codex plugin add vibe-timing@vibe-timing-zinx
```

To update later:

```bash
codex plugin marketplace upgrade vibe-timing-zinx
codex plugin add vibe-timing@vibe-timing-zinx
```

The installed plugin is a lightweight launcher skill. It opens the public arcade in Codex's side browser, so users do not need Node.js, a local server, an API key, or a VibeTiming account. Game updates appear immediately on the Site.

## Contribute a game

Fork the repository, copy `games/_template`, keep the game within the contribution limits, and open a pull request. Contributors never need direct write access to this repository.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [GAME_GUIDELINES.md](GAME_GUIDELINES.md) before building.

## Author

VibeTiming is developed and maintained by **Zinx**. Community games retain their contributor credit in each `game.json`.

## License

MIT. See [LICENSE](LICENSE).
