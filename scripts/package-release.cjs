#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const version = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
const releaseDir = path.join(root, "release");
const pluginArchive = path.join(releaseDir, `vibe-timing-plugin-${version}.zip`);
const skillArchive = path.join(releaseDir, `vibe-timing-skill-${version}.zip`);

fs.rmSync(releaseDir, { recursive: true, force: true });
fs.mkdirSync(releaseDir, { recursive: true });

execFileSync("zip", [
  "-qr",
  pluginArchive,
  "vibe-timing",
  "-x",
  "vibe-timing/mcp/*",
  "vibe-timing/qa/*",
  "vibe-timing/ui/*",
  "vibe-timing/scripts/*",
], { cwd: path.join(root, "plugins") });
execFileSync("zip", ["-qr", skillArchive, "vibe-timing"], { cwd: path.join(root, "plugins", "vibe-timing", "skills") });

const archives = [pluginArchive, skillArchive];
const sums = archives.map((file) => {
  const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
  return `${hash}  ${path.basename(file)}`;
});
fs.writeFileSync(path.join(releaseDir, "SHA256SUMS"), `${sums.join("\n")}\n`);
process.stdout.write(`${archives.map((file) => path.relative(root, file)).join("\n")}\nrelease/SHA256SUMS\n`);
