# Vibe Time Design System

## Intent

Mood: a cheap pixel toy sitting beside a clean coding workspace—quiet at rest, lively only when touched. Deliberately low-fi, never careless.

## Color

Use a restrained product palette in OKLCH. White carries the shell; moss green marks primary actions and active state; amber and coral distinguish game personalities; deep neutral ink keeps the interface readable.

```css
:root {
  --color-bg: oklch(1 0 0);
  --color-surface: oklch(0.975 0.008 160);
  --color-surface-strong: oklch(0.94 0.014 160);
  --color-ink: oklch(0.19 0.025 165);
  --color-muted: oklch(0.47 0.025 165);
  --color-primary: oklch(0.55 0.119 160);
  --color-primary-deep: oklch(0.43 0.105 160);
  --color-amber: oklch(0.78 0.15 78);
  --color-coral: oklch(0.67 0.17 28);
  --color-blue: oklch(0.62 0.12 238);
  --color-danger: oklch(0.58 0.18 25);
  --color-focus: oklch(0.68 0.14 160);
}
```

## Typography

Use the native system stack for instant rendering and a familiar desktop feel. Use one family with regular, semibold, and bold weights. Body is 1rem; supporting text is 0.875rem; HUD labels use 0.75rem with modest tracking. Scores use tabular numerals.

## Layout

The shell has two states: game shelf and active game. The shelf uses one dominant random-play action followed by three distinct game choices. Active games share a stable header, score area, playfield, pause/exit controls, and result panel. Avoid nested cards and unnecessary navigation.

## Components

- Glass shell: translucent white surface, restrained blur, one-pixel rim, subtle lower shade.
- Game tile: one clear game name, input hint, typical duration, and a live miniature motif.
- Primary action: moss fill with near-white text.
- HUD chip: compact status or input label, never decorative prose.
- Playfield: dark neutral stage with high-contrast pieces and no textured background.
- Result panel: score, best score, replay, and change-game actions.

## Motion

Shell transitions use 150–220 ms ease-out motion. Game loops use requestAnimationFrame. Feedback can use short scale, pixel bursts, or color changes. Respect reduced motion by removing ambient particles and nonessential transitions while preserving game state feedback.

## Responsive Behavior

Designed first for a compact Codex side panel. Below 620px, game tiles stack and playfield controls remain reachable. Above 620px, tiles form a three-column shelf. The playfield keeps a stable aspect ratio and never depends on hover. A quiet `BY ZINX` HUD token stays visible without competing with the game.
