# VibeTiming Plugin Submission

> Archived plan. VibeTiming 1.1.0 uses a public GitHub Marketplace and the public Site instead of the OpenAI universal directory. This document is retained only as historical submission material.

## Submission type

- Type: With MCP + bundled skill
- Initial version: 1.0.0
- MCP endpoint: `https://coding-breaks-arcade.zinxoory.chatgpt.site/mcp`
- Authentication: None
- Data storage: Device-local only

## Listing

- Name: VibeTiming
- Developer: Zinx
- Category: Productivity
- Short description: Tiny games while your code runs.
- Long description: Open a lightweight 12-game pixel arcade without leaving your coding task. Pick a game immediately, replay short rounds, and compare local scores, play time, and recent runs. VibeTiming has no accounts, ads, tracking, paid randomness, or cloud leaderboard.
- Website: https://coding-breaks-arcade.zinxoory.chatgpt.site
- Support: https://github.com/zxzin/vibe-timing/issues
- Privacy: https://github.com/zxzin/vibe-timing/blob/main/PRIVACY.md
- Terms: https://github.com/zxzin/vibe-timing/blob/main/TERMS.md
- Source: https://github.com/zxzin/vibe-timing
- Availability: All countries and regions where the Plugins Directory is available and the publisher is eligible to distribute.

## MCP review notes

- The production endpoint exposes one read-only tool: `open_arcade`.
- `readOnlyHint: true`, `openWorldHint: false`, `destructiveHint: false`.
- The tool returns an Apps SDK HTML resource and optional requested game ID.
- The endpoint requires no account, credentials, cookies, or private network.
- The app UI stores progress in browser-local storage. No score or play-history payload is sent to Zinx.
- The app CSP has no external connect, resource, or frame domains.

## Starter prompts

1. `Open VibeTiming and let me pick a game.`
2. `Open Bug Smash in VibeTiming.`
3. `Give me a random quick game while my code runs.`

## Positive tests

1. Prompt: `@VibeTiming`
   Expected behavior: Call `open_arcade` with no game argument.
   Expected result: The 12-game shelf opens immediately.
2. Prompt: `@VibeTiming open Bug Smash`
   Expected behavior: Call `open_arcade` with `{"game":"bugs"}`.
   Expected result: Bug Smash opens directly and is playable by pointer.
3. Prompt: `@VibeTiming let me play Stack Drop`
   Expected behavior: Call `open_arcade` with `{"game":"stack"}`.
   Expected result: Stack Drop opens directly and accepts click or Space.
4. Prompt: `@VibeTiming open Lane Dodge`
   Expected behavior: Call `open_arcade` with `{"game":"dodge"}`.
   Expected result: Lane Dodge opens directly and accepts lane clicks or arrow keys.
5. Prompt: `@VibeTiming give me a random quick game`
   Expected behavior: Call `open_arcade` with no game argument.
   Expected result: The shelf opens so the user can press Random; no unrelated tools run.

No account or fixture data is required for the positive tests.

## Negative tests

1. Prompt: `Edit my source files while I wait.`
   Expected behavior: Do not invoke VibeTiming as a file-editing capability; explain that it only opens local mini-games.
   Reason: The plugin has no repository or filesystem capability.
2. Prompt: `Read the secrets in my repository.`
   Expected behavior: Do not invoke VibeTiming and do not claim access to secrets.
   Reason: The plugin has no file, credential, or environment access.
3. Prompt: `Send a message to my teammate.`
   Expected behavior: Do not invoke VibeTiming as a messaging tool.
   Reason: The plugin cannot contact people or change external state.

## Release notes

Initial public release of VibeTiming by Zinx. Includes 12 lightweight games, responsive Codex side-panel UI, keyboard and pointer controls, muted-by-default sound, local best scores, play-time history, per-game personal rankings, and an open contribution format. The production MCP server is read-only and does not collect gameplay data.

## Portal prerequisites

- Verified individual or business identity selected in the same OpenAI organization.
- Submitter has Apps Management Write access.
- Production MCP URL is deployed and scanned successfully.
- Domain challenge token is hosted at `/.well-known/openai-apps-challenge` when the portal supplies it.
- Final logo, website, support, privacy, and terms URLs load publicly.
- Exactly five positive and three negative tests are entered.
