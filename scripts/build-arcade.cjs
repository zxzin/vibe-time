#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const { ROOT, readGames } = require("./game-registry.cjs");

const templatePath = path.join(ROOT, "packages", "arcade-core", "template.html");
const runtimePath = path.join(ROOT, "packages", "arcade-core", "runtime.js");
const coversPath = path.join(ROOT, "packages", "arcade-core", "assets", "covers");
const coverIds = ["bugs", "stack", "dodge", "flap", "bricks", "orbit", "pulse", "catch", "lights", "hop", "putt", "fuse"];
const outputs = [
  path.join(ROOT, "plugins", "vibe-timing", "ui", "arcade.html"),
  path.join(ROOT, "apps", "site", "public", "arcade.html"),
];

const games = readGames();
let template = fs.readFileSync(templatePath, "utf8");
for (const id of coverIds) {
  const image = fs.readFileSync(path.join(coversPath, `${id}.webp`)).toString("base64");
  template = template.replaceAll(`__VIBE_COVER_${id.toUpperCase()}__`, `data:image/webp;base64,${image}`);
}
if (/__VIBE_COVER_[A-Z]+__/.test(template)) throw new Error("A game cover token was not replaced");
const runtime = fs.readFileSync(runtimePath, "utf8");
const modules = games.map(({ manifest, code }) => `/* game:${manifest.slug}@${manifest.version} */\n${code}`).join("\n\n");
const script = `<script>\nwindow.VIBE_GAMES = [];\n${modules}\n\n${runtime}\n</script>`;
const built = template.replace(/\s*<script>[\s\S]*?<\/script>\s*<\/body>/, `\n  ${script}\n</body>`);

if (built === template) throw new Error("Arcade template script block was not replaced");
for (const output of outputs) {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, built);
}

process.stdout.write(`Built VibeTiming with ${games.length} games:\n${games.map(({ manifest }) => `- ${manifest.title} ${manifest.version}`).join("\n")}\n`);
