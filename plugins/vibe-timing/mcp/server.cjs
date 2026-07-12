#!/usr/bin/env node

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const readline = require("node:readline");

const ROOT = path.resolve(__dirname, "..");
const UI_URI = "ui://widget/vibe-timing-arcade.html";
const DATA_DIR = process.env.VIBE_TIMING_DATA_DIR || process.env.VIBE_TIME_DATA_DIR || path.join(os.homedir(), ".vibe-timing");
const DATA_FILE = path.join(DATA_DIR, "progress.json");
const LEGACY_DATA_FILES = [
  path.join(os.homedir(), ".vibe-time", "progress.json"),
  path.join(os.homedir(), ".coding-breaks", "progress.json"),
];
const GAME_IDS = ["bugs", "stack", "dodge", "flap", "bricks", "orbit", "pulse", "catch", "lights", "hop", "putt", "fuse"];
const MAX_HISTORY = 120;
const TOP_RUNS = 5;
const EMPTY_PROGRESS = { schemaVersion: 2, best: {}, plays: 0, totalSeconds: 0, totalScore: 0, byGame: {}, history: [] };

function safeNumber(value, max = 1e9) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.min(max, Math.floor(number))) : 0;
}

function normalizeBest(value) {
  const best = {};
  for (const id of GAME_IDS) best[id] = safeNumber(value?.[id]);
  return best;
}

function normalizeRun(value) {
  if (!value || !GAME_IDS.includes(value.game)) return null;
  const endedAt = safeNumber(value.endedAt, 9e15) || Date.now();
  return { id: String(value.id || `${endedAt}-${value.game}-${safeNumber(value.score)}`).slice(0, 96), game: value.game, score: safeNumber(value.score), seconds: safeNumber(value.seconds, 86400), endedAt };
}

function uniqueRuns(runs) {
  const seen = new Set();
  return runs.filter((run) => run && !seen.has(run.id) && seen.add(run.id));
}

function sortRuns(runs) {
  return [...runs].sort((a, b) => b.score - a.score || a.seconds - b.seconds || b.endedAt - a.endedAt);
}

function normalizeProgress(value = {}) {
  const history = uniqueRuns((Array.isArray(value.history) ? value.history : []).map(normalizeRun).filter(Boolean)).sort((a, b) => b.endedAt - a.endedAt).slice(0, MAX_HISTORY);
  const best = normalizeBest(value.best);
  const byGame = {};
  for (const id of GAME_IDS) {
    const saved = value.byGame?.[id] || {};
    const historyRuns = history.filter((run) => run.game === id);
    const savedTop = Array.isArray(saved.topRuns) ? saved.topRuns.map(normalizeRun).filter((run) => run?.game === id) : [];
    const topRuns = sortRuns(uniqueRuns([...historyRuns, ...savedTop])).slice(0, TOP_RUNS);
    const record = Math.max(best[id], safeNumber(saved.best), topRuns[0]?.score || 0);
    const recordRun = topRuns.find((run) => run.score === record);
    best[id] = record;
    byGame[id] = {
      plays: Math.max(safeNumber(saved.plays, 1e12), historyRuns.length),
      totalSeconds: Math.max(safeNumber(saved.totalSeconds, 1e12), historyRuns.reduce((sum, run) => sum + run.seconds, 0)),
      totalScore: Math.max(safeNumber(saved.totalScore, 1e12), historyRuns.reduce((sum, run) => sum + run.score, 0)),
      best: record,
      bestSeconds: recordRun?.seconds || safeNumber(saved.bestSeconds, 86400),
      lastPlayedAt: Math.max(safeNumber(saved.lastPlayedAt, 9e15), historyRuns[0]?.endedAt || 0),
      topRuns,
    };
  }
  return {
    schemaVersion: 2,
    best,
    plays: Math.max(safeNumber(value.plays, 1e12), Object.values(byGame).reduce((sum, game) => sum + game.plays, 0)),
    totalSeconds: Math.max(safeNumber(value.totalSeconds, 1e12), Object.values(byGame).reduce((sum, game) => sum + game.totalSeconds, 0)),
    totalScore: Math.max(safeNumber(value.totalScore, 1e12), Object.values(byGame).reduce((sum, game) => sum + game.totalScore, 0)),
    byGame,
    history,
  };
}

function mergeProgress(left, right) {
  const a = normalizeProgress(left);
  const b = normalizeProgress(right);
  const byGame = {};
  for (const id of GAME_IDS) {
    byGame[id] = {
      plays: Math.max(a.byGame[id].plays, b.byGame[id].plays),
      totalSeconds: Math.max(a.byGame[id].totalSeconds, b.byGame[id].totalSeconds),
      totalScore: Math.max(a.byGame[id].totalScore, b.byGame[id].totalScore),
      best: Math.max(a.byGame[id].best, b.byGame[id].best),
      bestSeconds: a.byGame[id].best >= b.byGame[id].best ? a.byGame[id].bestSeconds : b.byGame[id].bestSeconds,
      lastPlayedAt: Math.max(a.byGame[id].lastPlayedAt, b.byGame[id].lastPlayedAt),
      topRuns: sortRuns(uniqueRuns([...a.byGame[id].topRuns, ...b.byGame[id].topRuns])).slice(0, TOP_RUNS),
    };
  }
  return normalizeProgress({
    best: Object.fromEntries(GAME_IDS.map((id) => [id, Math.max(a.best[id], b.best[id])])),
    plays: Math.max(a.plays, b.plays), totalSeconds: Math.max(a.totalSeconds, b.totalSeconds), totalScore: Math.max(a.totalScore, b.totalScore),
    byGame,
    history: uniqueRuns([...a.history, ...b.history]).sort((x, y) => y.endedAt - x.endedAt).slice(0, MAX_HISTORY),
  });
}

function readProgress() {
  try {
    const source = fs.existsSync(DATA_FILE) ? DATA_FILE : LEGACY_DATA_FILES.find((file) => fs.existsSync(file));
    if (!source) return structuredClone(EMPTY_PROGRESS);
    const saved = JSON.parse(fs.readFileSync(source, "utf8"));
    return normalizeProgress(saved);
  } catch {
    return structuredClone(EMPTY_PROGRESS);
  }
}

function saveProgress(input) {
  const current = readProgress();
  const next = mergeProgress(current, input);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporary = `${DATA_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(next, null, 2));
  fs.renameSync(temporary, DATA_FILE);
  return next;
}

const tools = [
  {
    name: "open_arcade",
    title: "Open VibeTiming",
    description: "Open the VibeTiming pixel arcade and optionally preselect one game.",
    inputSchema: {
      type: "object",
      properties: {
        game: {
          type: "string",
          enum: GAME_IDS,
          description: "Optional game to open directly.",
        },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: {
      "openai/outputTemplate": UI_URI,
      "openai/toolInvocation/invoking": "Opening the arcade…",
      "openai/toolInvocation/invoked": "Arcade ready",
    },
  },
  {
    name: "load_progress",
    title: "Load local game progress",
    description: "Load high scores stored on this computer.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: { "ui/visibility": ["app"] },
  },
  {
    name: "save_progress",
    title: "Save local game progress",
    description: "Save high scores on this computer.",
    inputSchema: {
      type: "object",
      required: ["progress"],
      properties: {
        progress: {
          type: "object",
          required: ["best", "plays"],
          properties: {
            best: {
              type: "object",
              additionalProperties: { type: "number", minimum: 0 },
            },
            plays: { type: "number", minimum: 0 },
            schemaVersion: { type: "number", minimum: 1 },
            totalSeconds: { type: "number", minimum: 0 },
            totalScore: { type: "number", minimum: 0 },
            byGame: { type: "object", additionalProperties: { type: "object", additionalProperties: true } },
            history: {
              type: "array",
              maxItems: MAX_HISTORY,
              items: {
                type: "object",
                required: ["id", "game", "score", "seconds", "endedAt"],
                properties: {
                  id: { type: "string", maxLength: 96 },
                  game: { type: "string", enum: GAME_IDS },
                  score: { type: "number", minimum: 0 },
                  seconds: { type: "number", minimum: 0 },
                  endedAt: { type: "number", minimum: 0 },
                },
                additionalProperties: false,
              },
            },
          },
          additionalProperties: false,
        },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    _meta: { "ui/visibility": ["app"] },
  },
];

function toolResult(name, args) {
  if (name === "open_arcade") {
    return {
      content: [{ type: "text", text: "VibeTiming is ready. Pick a game and play." }],
      structuredContent: { view: "arcade", requestedGame: args?.game || null },
      _meta: { "openai/outputTemplate": UI_URI },
    };
  }
  if (name === "load_progress") {
    const progress = readProgress();
    return { content: [{ type: "text", text: "Local progress loaded." }], structuredContent: { progress } };
  }
  if (name === "save_progress") {
    const progress = saveProgress(args?.progress);
    return { content: [{ type: "text", text: "Local progress saved." }], structuredContent: { progress } };
  }
  throw new Error(`Unknown tool: ${name}`);
}

function handle(request) {
  const { id, method, params = {} } = request;
  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: params.protocolVersion || "2025-06-18",
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: "vibe-timing", version: "1.0.0" },
      },
    };
  }
  if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools } };
  if (method === "tools/call") {
    try {
      return { jsonrpc: "2.0", id, result: toolResult(params.name, params.arguments || {}) };
    } catch (error) {
      return {
        jsonrpc: "2.0",
        id,
        result: { isError: true, content: [{ type: "text", text: error.message }] },
      };
    }
  }
  if (method === "resources/list") {
    return {
      jsonrpc: "2.0",
      id,
      result: { resources: [{ uri: UI_URI, name: "VibeTiming Arcade", mimeType: "text/html;profile=mcp-app" }] },
    };
  }
  if (method === "resources/templates/list") return { jsonrpc: "2.0", id, result: { resourceTemplates: [] } };
  if (method === "resources/read") {
    if (params.uri !== UI_URI) throw new Error(`Unknown resource: ${params.uri}`);
    return {
      jsonrpc: "2.0",
      id,
      result: {
        contents: [{
          uri: UI_URI,
          mimeType: "text/html;profile=mcp-app",
          text: fs.readFileSync(path.join(ROOT, "ui", "arcade.html"), "utf8"),
          _meta: {
            "openai/widgetDescription": "VibeTiming by Zinx: a compact pixel arcade containing one-input games.",
            "openai/widgetPrefersBorder": false,
            "openai/widgetCSP": { connect_domains: [], resource_domains: [], frame_domains: [] },
          },
        }],
      },
    };
  }
  if (method?.startsWith("notifications/")) return null;
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

const input = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
input.on("line", (line) => {
  if (!line.trim()) return;
  try {
    const response = handle(JSON.parse(line));
    if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
  } catch (error) {
    process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32603, message: error.message } })}\n`);
  }
});
