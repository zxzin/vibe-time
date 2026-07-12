# VibeTiming Game API

Each game calls `window.VIBE_GAMES.push(definition)` from its entry file. The build script injects every validated entry into the shared arcade.

## Definition

Required presentation fields:

- `id`, `name`, `description`
- `shortControl`, `kicker`, `instruction`, `panel`, `hint`
- `glyph`, `accent`
- `create(api)`

Optional fields:

- `artClass` and `cardArt` for the shelf preview
- `laneControls` to show the shared left/right buttons

## Lifecycle

`create(api)` returns an object with any of these methods:

- `start()` — reset all state for a new round
- `frame(dt, now)` — update and draw one animation frame
- `pointer(point, event)` — handle a canvas pointer action
- `pointerMove(point, event)` — optionally track pointer movement for paddles or trays
- `key(event)` — handle keyboard input
- `move(direction)` — handle the shared left/right controls
- `stop()` — clean up resources not owned by the arcade runtime

## API

- `canvas`, `ctx`, `colors`
- `clear(fill)`, `roundRect(...)`, `text(...)`
- `setScore(value)`, `addScore(value)`, `getScore()`
- `finish(reason)`
- `beep(frequency, duration)`

Games must keep their own state inside `create`. Do not read storage, cookies, environment values, user files, or the network.
