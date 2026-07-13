#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const plugin = path.join(root, "plugins", "vibe-timing");
const manifest = JSON.parse(fs.readFileSync(path.join(plugin, ".codex-plugin", "plugin.json"), "utf8"));
if (manifest.name !== "vibe-timing") throw new Error("Plugin name must be vibe-timing");
if (manifest.author?.name !== "Zinx") throw new Error("Plugin author must be Zinx");
if (!fs.existsSync(path.join(plugin, "ui", "arcade.html"))) throw new Error("Built arcade is missing");
if (manifest.mcpServers) throw new Error("Launcher plugin should not require an MCP server");
const skill = fs.readFileSync(path.join(plugin, "skills", "play", "SKILL.md"), "utf8");
if (!skill.includes("name: play") || !skill.includes("# Play")) {
  throw new Error("Launcher skill must use the concise Play entry name");
}
if (!skill.includes("coding-breaks-arcade.zinxoory.chatgpt.site") || !skill.includes("in-app browser")) {
  throw new Error("Launcher skill must open the production Site in the in-app browser");
}
for (const key of ["homepage", "repository", "license"]) if (!manifest[key]) throw new Error(`Plugin ${key} is missing`);
for (const key of ["websiteURL", "privacyPolicyURL", "termsOfServiceURL"]) if (!manifest.interface?.[key]) throw new Error(`Plugin interface.${key} is missing`);
for (const key of ["composerIcon", "logo"]) {
  const asset = manifest.interface?.[key];
  if (!asset || !fs.existsSync(path.join(plugin, asset))) throw new Error(`Plugin ${key} asset is missing`);
}
if (!Array.isArray(manifest.interface?.defaultPrompt) || manifest.interface.defaultPrompt.length < 3) throw new Error("Plugin starter prompts are incomplete");
process.stdout.write("Validated VibeTiming plugin structure.\n");
