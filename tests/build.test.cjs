const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const pluginArcade = path.join(root, "plugins", "vibe-timing", "ui", "arcade.html");
const siteArcade = path.join(root, "apps", "site", "public", "arcade.html");

test("plugin and Site use the same built arcade", () => {
  const plugin = fs.readFileSync(pluginArcade, "utf8");
  const site = fs.readFileSync(siteArcade, "utf8");
  assert.equal(plugin, site);
  assert.match(plugin, /VibeTiming/);
  assert.match(plugin, /BY ZINX/);
  assert.match(plugin, /game:bug-smash@1\.2\.0/);
  assert.match(plugin, /game:stack-drop@1\.2\.0/);
  assert.match(plugin, /game:lane-dodge@1\.2\.0/);
  assert.match(plugin, /WIDE 10 SEC/);
  assert.match(plugin, /SHIELD PICKUP/);
  assert.match(plugin, /MAGNET 5 SEC/);
  assert.match(plugin, /URLSearchParams\(window\.location\.search\)/);
  assert.doesNotMatch(plugin, /Coding Breaks/);
});
