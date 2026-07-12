#!/bin/sh

set -eu

MARKETPLACE="vibe-timing-zinx"
PLUGIN="vibe-timing@vibe-timing-zinx"

if ! command -v codex >/dev/null 2>&1; then
  printf '%s\n' "Codex CLI was not found. Install or update Codex, then run this command again."
  exit 1
fi

printf '%s\n' "Adding the VibeTiming marketplace..."
codex plugin marketplace add zxzin/vibe-timing --ref main >/dev/null

printf '%s\n' "Refreshing VibeTiming..."
codex plugin marketplace upgrade "$MARKETPLACE" >/dev/null

printf '%s\n' "Installing VibeTiming..."
codex plugin add "$PLUGIN" >/dev/null

printf '\n%s\n' "VibeTiming is ready. Start a new Codex task and type @VibeTiming."
