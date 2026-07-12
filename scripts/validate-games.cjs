#!/usr/bin/env node

const { readGames } = require("./game-registry.cjs");

const games = readGames();
const ids = new Set();
for (const { manifest, code } of games) {
  if (ids.has(manifest.id)) throw new Error(`Duplicate game id: ${manifest.id}`);
  ids.add(manifest.id);
  if (!code.includes(`id: "${manifest.id}"`) && !code.includes(`id: '${manifest.id}'`)) throw new Error(`${manifest.slug}: entry id does not match manifest`);
  if (Buffer.byteLength(code) > 40 * 1024) throw new Error(`${manifest.slug}: entry exceeds the 40 KB V1 limit`);
  if (/\b(fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(/.test(code)) throw new Error(`${manifest.slug}: network access is not allowed`);
  if (/\b(eval|Function)\s*\(/.test(code)) throw new Error(`${manifest.slug}: dynamic code execution is not allowed`);
  if (/document\.cookie|localStorage|sessionStorage/.test(code)) throw new Error(`${manifest.slug}: games cannot access storage directly`);
}
process.stdout.write(`Validated ${games.length} VibeTiming games.\n`);
