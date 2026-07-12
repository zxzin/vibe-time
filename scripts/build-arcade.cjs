#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const { ROOT, readGames } = require("./game-registry.cjs");

const templatePath = path.join(ROOT, "packages", "arcade-core", "template.html");
const runtimePath = path.join(ROOT, "packages", "arcade-core", "runtime.js");
const outputs = [
  path.join(ROOT, "plugins", "vibe-time", "ui", "arcade.html"),
  path.join(ROOT, "apps", "site", "public", "arcade.html"),
];

const games = readGames();
const template = fs.readFileSync(templatePath, "utf8");
const runtime = fs.readFileSync(runtimePath, "utf8");
const modules = games.map(({ manifest, code }) => `/* game:${manifest.slug}@${manifest.version} */\n${code}`).join("\n\n");
const script = `<script>\nwindow.VIBE_GAMES = [];\n${modules}\n\n${runtime}\n</script>`;
const built = template.replace(/\s*<script>[\s\S]*?<\/script>\s*<\/body>/, `\n  ${script}\n</body>`);

if (built === template) throw new Error("Arcade template script block was not replaced");
for (const output of outputs) {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, built);
}

process.stdout.write(`Built Vibe Time with ${games.length} games:\n${games.map(({ manifest }) => `- ${manifest.title} ${manifest.version}`).join("\n")}\n`);
