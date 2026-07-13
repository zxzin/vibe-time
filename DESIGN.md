# VibeTiming · Zinx Design System

## Intent

Mood: a modern flat 8-bit toy inside a clean macOS-like glass shell—quiet while code runs, lively only when touched. The Zinx signature is liquid-glass shell material, crisp red-white-blue-green pixel illustration, restrained square-particle atmosphere, and direct English copy. Deliberately low-fi, never blurry or careless.

The interface must not drift into generic arcade neon, a SaaS card dashboard, or thick comic framing. Pixel details carry state and interaction; they are not a background texture.

## Color

Use an RGBW product palette in OKLCH. White carries the liquid-glass shell. Green marks primary actions and success. Red marks danger and failure. Blue marks information and speed. Each cartridge takes one of these colors as its lead while keeping RGBW feedback inside the game. Deep green-black ink keeps the interface readable. Color appears as refracted surface tint, small HUD tokens, and square pixel particles rather than large decorative blocks.

```css
:root {
  --color-bg: oklch(0.975 0.008 205);
  --color-surface: oklch(0.995 0.003 190 / 0.58);
  --color-surface-strong: oklch(0.94 0.014 160);
  --color-ink: oklch(0.19 0.025 165);
  --color-muted: oklch(0.47 0.025 165);
  --color-green: oklch(0.55 0.119 160);
  --color-green-deep: oklch(0.43 0.105 160);
  --color-red: oklch(0.67 0.18 28);
  --color-blue: oklch(0.62 0.12 238);
  --color-focus: oklch(0.68 0.14 160);
}
```

## Typography

Use the native system stack for instant rendering and a familiar desktop feel. Use one family with regular, semibold, and bold weights. Body is 1rem; supporting text is 0.875rem; HUD labels use 0.75rem with modest tracking. Scores use tabular numerals.

## Layout

The shell has three states: game shelf, active game, and personal leaderboard. The shelf is deliberately blunt: one compact Random button and twelve equal game choices showing only artwork, name, and best score. Selecting a game starts it immediately. Active games share a stable header, score area, playfield, exit controls, and result panel. The leaderboard is a compact local stats view with summary totals, per-game top runs, and recent rounds. Avoid descriptions, nested cards, tutorials, and unnecessary navigation on the shelf.

## Components

- Glass shell: translucent cool-white surface, controlled blur and saturation, one-pixel refractive rim, subtle lower shade.
- Pixel atmosphere: sparse 2–4 px square particles behind the shell; never grids, scanlines, glow blobs, or textured fills.
- Game cartridge: a 2:1 modern flat cartoon pixel-art cover, game name, and personal best only. Covers use hard pixel edges, large dark-outlined silhouettes, flat RGBW color blocks, and at most one shadow tone; liquid glass belongs to the shell, not the illustration. Every cover must show the player, target, hazard, and direction clearly at sidebar size. Equal tiles are intentional because every choice has the same action and importance.
- Primary action: moss fill with near-white text.
- HUD chip: compact status, local mode, input, or ready label with square state tokens; never decorative prose.
- Playfield: dark neutral stage with high-contrast pieces and no textured background.
- Result panel: score, best score, replay, and change-game actions.
- Personal leaderboard: a `LOCAL` status chip, three aggregate counters, one per-game top-five list, and one recent-run list. Never compare raw scores between different games.

## Motion

Shell transitions use 150–220 ms ease-out motion. Game loops use requestAnimationFrame. Feedback can use short scale, pixel bursts, or color changes. Respect reduced motion by removing ambient particles and nonessential transitions while preserving game state feedback.

### Game juice

- Every game has three feedback weights: a quiet normal success, a stronger perfect/combo success, and one milestone moment. Constant flashing and constant shake are defects.
- High-skill play earns visible rewards through perfect timing, near misses, streak multipliers, bonus targets, or escalating speed. Rewards stay inside the round; no currency, loot, or daily-loss mechanics.
- Perfect actions may use a 12–35 ms hit stop, a short score punch, a bounded square-particle burst, and one concise HUD callout. Normal actions use fewer effects.
- A game adds at most one secondary rule beyond its primary input and goal. The rule must be readable from the playfield without a tutorial.
- Each game may surface one rare pickup or charged state. It must use the existing input, show its effect directly in the HUD or playfield, and expire within the current round.
- Powerups reward attention or skilled positioning. They never become currencies, inventory systems, random purchases, or required progression.
- Reduced-motion mode removes hit stop, stage scaling, and nonessential burst particles while preserving score, color, and state changes.

## Responsive Behavior

Designed first for a compact Codex side panel. The shelf keeps three columns and grows vertically to four rows; artwork and labels tighten without wrapping or adding copy. The playfield keeps a stable aspect ratio and never depends on hover. A quiet `BY ZINX` HUD token stays visible without competing with the game.

### Side-panel contract

- Adapt from the available container width, not assumptions about the outer browser window.
- Random, game names, scores, HUD values, Back, Play again, and Change game stay on one line. Use `flex-wrap: nowrap` and `white-space: nowrap`; truncate secondary text instead of wrapping controls.
- Icons and labels share one horizontal alignment row. Legacy Grid placement properties must be reset when a control becomes Flex.
- Below 520 px, reduce artwork, spacing, and secondary text before shrinking touch targets. Interactive controls remain at least 44 px high.
- Below 360 px, hide optional score copy and instructions before changing the three-column information architecture.
