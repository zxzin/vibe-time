# Product

## Register

product

## Users

Codex desktop users who are waiting for a coding task, build, test, or long-running agent operation. They are already using a mouse and keyboard and want a short diversion without installing another app, learning complex controls, or losing their place in Codex.

## Product Purpose

VibeTiming is an open mini-game shelf by Zinx, invoked while a coding task is running. It opens beside the Codex conversation, starts a game within seconds, and makes it easy to replay or switch without losing the coding context. Success means users understand the first screen immediately, voluntarily play another round, and can contribute new games without gaining repository write access.

## Brand Personality

Low-fi, playful, crisp, lightweight. Copy is short and direct. Pixel feedback is energetic without becoming noisy or childish. Public authorship appears quietly as `by Zinx`.

## Anti-references

- Heavy game launchers, app-store dashboards, and account-first onboarding.
- Casino-like rewards, loot boxes, daily streak punishment, virtual currencies, deceptive timers, and attention traps.
- Generic purple-blue AI gradients, thick comic borders, neon cyberpunk grids, and noisy arcade chrome.
- Tutorial overlays, multi-step setup, complex control schemes, and games that need more than one sentence of explanation.

## Design Principles

- Play within three seconds: invocation leads straight to a small game shelf and one obvious action.
- One input, one goal: each game works with clicks, Space, or left/right keys and teaches itself through play.
- One more round through mastery: replay comes from hand feel, in-round combos, rising difficulty, random variation, personal bests, and immediate feedback.
- Personal comparison first: completed runs record score and duration locally; rankings stay per game so incompatible scoring systems are never mixed.
- Local and light: a game has one primary input, starts in three seconds, targets 20–90 second rounds, and stays under 40 KB of game code for V1.
- Open contribution, controlled release: anyone may submit a game through a fork and pull request; only maintainers can merge and publish.
- Every loop cleans up: leaving a game stops animation frames, timers, audio, and event listeners.

## Accessibility & Inclusion

Target WCAG 2.2 AA for the shell. All menus and games support keyboard control, visible focus, non-color status cues, muted-by-default audio, pause/exit, and reduced-motion behavior. Controls remain at least 44 by 44 CSS pixels where applicable. Games do not rely on rapid flashing or sound alone. Retention mechanics cannot use daily loss aversion, paid randomness, artificial scarcity, or blocked exits.
