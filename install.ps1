$ErrorActionPreference = "Stop"

if (-not (Get-Command codex -ErrorAction SilentlyContinue)) {
    Write-Error "Codex CLI was not found. Install or update Codex, then run this command again."
    exit 1
}

Write-Host "Adding the VibeTiming marketplace..."
codex plugin marketplace add zxzin/vibe-timing --ref main | Out-Null
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Refreshing VibeTiming..."
codex plugin marketplace upgrade vibe-timing-zinx | Out-Null
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Installing VibeTiming..."
codex plugin add vibe-timing@vibe-timing-zinx | Out-Null
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host ""
Write-Host "VibeTiming is ready. Start a new Codex task and type @VibeTiming."
