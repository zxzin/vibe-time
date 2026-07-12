---
name: vibe-time
description: Open the Vibe Time mini-game arcade by Zinx. Use when the user mentions Vibe Time, asks to play a tiny game while waiting for code, or names Bug Smash, Stack Drop, or Lane Dodge.
---

# Vibe Time

Open the arcade immediately. Do not ask setup questions and do not explain the plugin before opening it.

Call the `open_arcade` tool from the `vibe-time` MCP server.

- If the user names Bug Smash, pass `{"game":"bugs"}`.
- If the user names Stack Drop, pass `{"game":"stack"}`.
- If the user names Lane Dodge, pass `{"game":"dodge"}`.
- Otherwise, omit `game` so the game shelf opens.

The game UI is the response. Keep any accompanying text to one short sentence at most.
