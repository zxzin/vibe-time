const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const readline = require("node:readline");
const { spawn } = require("node:child_process");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const serverPath = path.join(root, "plugins", "vibe-timing", "mcp", "server.cjs");

test("progress storage migrates legacy scores and keeps run history idempotent", async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "vibe-time-progress-"));
  fs.writeFileSync(path.join(dataDir, "progress.json"), JSON.stringify({ best: { bugs: 7 }, plays: 3 }));
  const child = spawn(process.execPath, [serverPath], { env: { ...process.env, VIBE_TIME_DATA_DIR: dataDir }, stdio: ["pipe", "pipe", "inherit"] });
  const lines = readline.createInterface({ input: child.stdout });
  const pending = new Map();
  lines.on("line", (line) => {
    const response = JSON.parse(line);
    const handler = pending.get(response.id);
    if (handler) { pending.delete(response.id); handler(response); }
  });
  let nextId = 1;
  const request = (method, params) => new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, resolve);
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
  });
  t.after(() => { child.kill(); fs.rmSync(dataDir, { recursive: true, force: true }); });

  const migrated = await request("tools/call", { name: "load_progress", arguments: {} });
  assert.equal(migrated.result.structuredContent.progress.schemaVersion, 2);
  assert.equal(migrated.result.structuredContent.progress.best.bugs, 7);
  assert.equal(migrated.result.structuredContent.progress.plays, 3);

  const run = { id: "run-1", game: "bugs", score: 9, seconds: 31, endedAt: 123456789 };
  const update = {
    schemaVersion: 2,
    best: { bugs: 9 },
    plays: 4,
    totalSeconds: 31,
    totalScore: 9,
    byGame: { bugs: { plays: 1, totalSeconds: 31, totalScore: 9, best: 9, bestSeconds: 31, lastPlayedAt: run.endedAt, topRuns: [run] } },
    history: [run],
  };
  await request("tools/call", { name: "save_progress", arguments: { progress: update } });
  await request("tools/call", { name: "save_progress", arguments: { progress: update } });
  const loaded = await request("tools/call", { name: "load_progress", arguments: {} });
  const progress = loaded.result.structuredContent.progress;
  assert.equal(progress.best.bugs, 9);
  assert.equal(progress.plays, 4);
  assert.equal(progress.totalSeconds, 31);
  assert.equal(progress.totalScore, 9);
  assert.equal(progress.history.length, 1);
  assert.equal(progress.byGame.bugs.topRuns.length, 1);
});
