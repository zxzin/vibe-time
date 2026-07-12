/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";
import arcadeHtml from "../public/arcade.html?raw";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

const MCP_PROTOCOL_VERSION = "2025-06-18";
const ARCADE_RESOURCE_URI = "ui://widget/vibe-timing-arcade.html";
const GAME_IDS = ["bugs", "stack", "dodge", "flap", "bricks", "orbit", "pulse", "catch", "lights", "hop", "putt", "fuse"];
const OPEN_ARCADE_TOOL = {
  name: "open_arcade",
  title: "Open VibeTiming",
  description: "Open the VibeTiming pixel arcade and optionally preselect one game.",
  inputSchema: {
    type: "object",
    properties: { game: { type: "string", enum: GAME_IDS, description: "Optional game to open directly." } },
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  _meta: {
    "openai/outputTemplate": ARCADE_RESOURCE_URI,
    "openai/toolInvocation/invoking": "Opening the arcade…",
    "openai/toolInvocation/invoked": "Arcade ready",
  },
};

function mcpResponse(id: unknown, result: unknown, status = 200): Response {
  return Response.json({ jsonrpc: "2.0", id, result }, {
    status,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-expose-headers": "MCP-Protocol-Version",
      "MCP-Protocol-Version": MCP_PROTOCOL_VERSION,
    },
  });
}

async function handleMcpRequest(request: Request, env: Env): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type, MCP-Protocol-Version" } });
  }
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { allow: "POST, OPTIONS" } });

  let message: { id?: unknown; method?: string; params?: Record<string, unknown> };
  try { message = await request.json(); }
  catch { return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 }); }

  const { id = null, method, params = {} } = message;
  if (method?.startsWith("notifications/")) return new Response(null, { status: 202 });
  if (method === "initialize") return mcpResponse(id, { protocolVersion: MCP_PROTOCOL_VERSION, capabilities: { tools: {}, resources: {} }, serverInfo: { name: "vibe-timing", version: "1.0.0" } });
  if (method === "ping") return mcpResponse(id, {});
  if (method === "tools/list") return mcpResponse(id, { tools: [OPEN_ARCADE_TOOL] });
  if (method === "tools/call") {
    if (params.name !== "open_arcade") return Response.json({ jsonrpc: "2.0", id, error: { code: -32602, message: "Unknown tool" } }, { status: 400 });
    const args = (params.arguments || {}) as { game?: string };
    const requestedGame = GAME_IDS.includes(args.game || "") ? args.game : null;
    return mcpResponse(id, {
      content: [{ type: "text", text: "VibeTiming is ready. Pick a game and play." }],
      structuredContent: { view: "arcade", requestedGame },
      _meta: { "openai/outputTemplate": ARCADE_RESOURCE_URI },
    });
  }
  if (method === "resources/list") return mcpResponse(id, { resources: [{ uri: ARCADE_RESOURCE_URI, name: "VibeTiming Arcade", mimeType: "text/html;profile=mcp-app" }] });
  if (method === "resources/templates/list") return mcpResponse(id, { resourceTemplates: [] });
  if (method === "resources/read") {
    if (params.uri !== ARCADE_RESOURCE_URI) return Response.json({ jsonrpc: "2.0", id, error: { code: -32602, message: "Unknown resource" } }, { status: 400 });
    return mcpResponse(id, { contents: [{
      uri: ARCADE_RESOURCE_URI,
      mimeType: "text/html;profile=mcp-app",
      text: arcadeHtml,
      _meta: {
        "openai/widgetDescription": "VibeTiming by Zinx: a compact 12-game pixel arcade.",
        "openai/widgetPrefersBorder": false,
        "openai/widgetCSP": { connect_domains: [], resource_domains: [], frame_domains: [] },
      },
    }] });
  }
  return Response.json({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } }, { status: 404 });
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/mcp") return handleMcpRequest(request, env);

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    return handler.fetch(request, env, ctx);
  },
};

export default worker;
