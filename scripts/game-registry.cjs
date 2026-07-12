const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const GAMES_DIR = path.join(ROOT, "games");
const REQUIRED = ["id", "slug", "version", "order", "title", "description", "entry", "controls", "author", "license"];

function readGames() {
  return fs.readdirSync(GAMES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_") && !entry.name.startsWith("."))
    .map((entry) => {
      const directory = path.join(GAMES_DIR, entry.name);
      const manifestPath = path.join(directory, "game.json");
      if (!fs.existsSync(manifestPath)) throw new Error(`${entry.name}: missing game.json`);
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      for (const field of REQUIRED) if (manifest[field] === undefined || manifest[field] === "") throw new Error(`${entry.name}: missing ${field}`);
      if (manifest.slug !== entry.name) throw new Error(`${entry.name}: slug must match directory name`);
      if (!/^[a-z][a-z0-9-]{1,31}$/.test(manifest.id)) throw new Error(`${entry.name}: invalid id`);
      if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) throw new Error(`${entry.name}: version must be semver`);
      if (!Array.isArray(manifest.controls) || !manifest.controls.length) throw new Error(`${entry.name}: controls must be a non-empty array`);
      const entryPath = path.join(directory, manifest.entry);
      if (!fs.existsSync(entryPath)) throw new Error(`${entry.name}: missing ${manifest.entry}`);
      const code = fs.readFileSync(entryPath, "utf8");
      new Function(code);
      return { directory, manifest, code };
    })
    .sort((a, b) => a.manifest.order - b.manifest.order || a.manifest.id.localeCompare(b.manifest.id));
}

module.exports = { ROOT, readGames };
