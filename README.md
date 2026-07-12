# Vibe Time

**Tiny pixel games while your code runs.**

Vibe Time is an open mini-game platform for the Codex side panel, developed by **Zinx**. Every game is intentionally small: one primary input, one obvious goal, and a round short enough to fit between a prompt and a finished coding task.

## Play

- **Bug Smash** — click fast, build an in-round combo.
- **Stack Drop** — one-button timing with perfect-drop bonuses.
- **Lane Dodge** — move left or right as the speed rises.

No accounts, ads, loot boxes, daily streak pressure, or paid randomness.

## Repository

```text
apps/site/              ChatGPT Sites edition
plugins/vibe-time/      Codex plugin and local MCP app
packages/arcade-core/   Shared arcade shell and runtime
games/                  Independently contributed games
scripts/                Build and validation tools
```

## Develop

```bash
npm test
node plugins/vibe-time/scripts/preview.cjs
```

Open `http://127.0.0.1:4173`.

## Install in Codex

```bash
codex plugin marketplace add zxzin/vibe-time
codex plugin add vibe-time@vibe-time-zinx
```

Then start a new Codex task and mention `@Vibe Time`.

## Contribute a game

Fork the repository, copy `games/_template`, keep the game within the contribution limits, and open a pull request. Contributors never need direct write access to this repository.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [GAME_GUIDELINES.md](GAME_GUIDELINES.md) before building.

## Author

Vibe Time is developed and maintained by **Zinx**. Community games retain their contributor credit in each `game.json`.

## License

MIT. See [LICENSE](LICENSE).
