#!/usr/bin/env node

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const readline = require("node:readline");

const ROOT = path.resolve(__dirname, "..");
const UI_URI = "ui://widget/vibe-time-arcade.html";
const DATA_DIR = process.env.VIBE_TIME_DATA_DIR || path.join(os.homedir(), ".vibe-time");
const DATA_FILE = path.join(DATA_DIR, "progress.json");
const LEGACY_DATA_FILE = path.join(os.homedir(), ".coding-breaks", "progress.json");
const EMPTY_PROGRESS = { best: {}, plays: 0 };

function normalizeBest(value) {
  const best = {};
  for (const [id, score] of Object.entries(value || {})) best[id] = Math.max(0, Number(score) || 0);
  return best;
}

function readProgress() {
  try {
    const source = fs.existsSync(DATA_FILE) ? DATA_FILE : LEGACY_DATA_FILE;
    const saved = JSON.parse(fs.readFileSync(source, "utf8"));
    return {
      best: normalizeBest(saved?.best),
      plays: Number(saved?.plays) || 0,
    };
  } catch {
    return structuredClone(EMPTY_PROGRESS);
  }
}

function saveProgress(input) {
  const current = readProgress();
  const incoming = normalizeBest(input?.best);
  const ids = new Set([...Object.keys(current.best), ...Object.keys(incoming)]);
  const next = {
    best: Object.fromEntries([...ids].map((id) => [id, Math.max(current.best[id] || 0, incoming[id] || 0)])),
    plays: Math.max(current.plays, Number(input?.plays) || 0),
  };
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporary = `${DATA_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(next, null, 2));
  fs.renameSync(temporary, DATA_FILE);
  return next;
}

const tools = [
  {
    name: "open_arcade",
    title: "Open Vibe Time",
    description: "Open the Vibe Time pixel arcade and optionally preselect one game.",
    inputSchema: {
      type: "object",
      properties: {
        game: {
          type: "string",
          enum: ["bugs", "stack", "dodge"],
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
      content: [{ type: "text", text: "Vibe Time is ready. Pick a game and play." }],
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
        serverInfo: { name: "vibe-time", version: "0.1.0" },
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
      result: { resources: [{ uri: UI_URI, name: "Vibe Time Arcade", mimeType: "text/html;profile=mcp-app" }] },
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
            "openai/widgetDescription": "Vibe Time by Zinx: a compact pixel arcade containing one-input games.",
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
