#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const plugin = path.join(root, "plugins", "vibe-time");
const manifest = JSON.parse(fs.readFileSync(path.join(plugin, ".codex-plugin", "plugin.json"), "utf8"));
const mcp = JSON.parse(fs.readFileSync(path.join(plugin, ".mcp.json"), "utf8"));
if (manifest.name !== "vibe-time") throw new Error("Plugin name must be vibe-time");
if (manifest.author?.name !== "Zinx") throw new Error("Plugin author must be Zinx");
if (!manifest.mcpServers || !Object.keys(mcp.mcpServers || {}).length) throw new Error("Plugin MCP server is missing");
if (!fs.existsSync(path.join(plugin, "ui", "arcade.html"))) throw new Error("Built arcade is missing");
process.stdout.write("Validated Vibe Time plugin structure.\n");
