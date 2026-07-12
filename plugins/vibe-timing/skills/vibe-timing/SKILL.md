---
name: vibe-timing
description: Open the VibeTiming 12-game mini arcade by Zinx. Use when the user mentions VibeTiming, asks to play while waiting for code, or names any bundled game.
---

# VibeTiming

Open the arcade immediately. Do not ask setup questions and do not explain the plugin before opening it.

Call the `open_arcade` tool from the `vibe-timing` MCP server.

- If the user names Bug Smash, pass `{"game":"bugs"}`.
- If the user names Stack Drop, pass `{"game":"stack"}`.
- If the user names Lane Dodge, pass `{"game":"dodge"}`.
- If the user names Flap Byte, pass `{"game":"flap"}`.
- If the user names Brick Break, pass `{"game":"bricks"}`.
- If the user names Orbit Flip, pass `{"game":"orbit"}`.
- If the user names Pulse Lock, pass `{"game":"pulse"}`.
- If the user names Pixel Catch, pass `{"game":"catch"}`.
- If the user names Copy Lights, pass `{"game":"lights"}`.
- If the user names Hop Run, pass `{"game":"hop"}`.
- If the user names One Putt, pass `{"game":"putt"}`.
- If the user names Fuse Line, pass `{"game":"fuse"}`.
- Otherwise, omit `game` so the game shelf opens.

The game UI is the response. Keep any accompanying text to one short sentence at most.
