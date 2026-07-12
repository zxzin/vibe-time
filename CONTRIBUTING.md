# Contributing to VibeTiming

VibeTiming accepts tiny games through GitHub pull requests. You do not need write access to the main repository.

## Contribution flow

1. Fork the repository.
2. Copy `games/_template` to `games/your-game-slug`.
3. Implement one game without changing the arcade core, plugin, MCP server, Site, or release scripts.
4. Run `npm test`.
5. Open a pull request using the repository template.
6. Address review feedback. A Zinx maintainer decides whether the game ships.

## Pull request boundary

A normal game contribution may change only its own folder under `games/`. Changes outside that folder require prior maintainer discussion and a separate pull request.

By submitting a pull request, you confirm that you created the contribution or have the right to submit it, and you agree to license it under this repository's MIT License.

## Review criteria

- Starts without a tutorial.
- Uses one primary action, or left/right movement.
- Runs comfortably in a compact side panel.
- Cleans up timers, animation, and audio when stopped.
- Contains no network requests, storage access, ads, analytics, gambling, tracking, or user-data collection.
- Uses original or properly licensed assets.
- Credits every contributor and third-party asset.
