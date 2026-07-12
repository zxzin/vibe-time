import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the VibeTiming site shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>VibeTiming by Zinx/);
  assert.match(html, /VibeTiming arcade by Zinx/);
  assert.match(html, /src="\/arcade.html"/);
  assert.match(html, /VibeTiming by Zinx/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/);
});

test("bundles the English shared arcade", async () => {
  const arcade = await readFile(new URL("../public/arcade.html", import.meta.url), "utf8");
  assert.match(arcade, /<html lang="en">/);
  assert.match(arcade, /Bug Smash/);
  assert.match(arcade, /Stack Drop/);
  assert.match(arcade, /Lane Dodge/);
  assert.match(arcade, /Flap Byte/);
  assert.match(arcade, /Brick Break/);
  assert.match(arcade, /Orbit Flip/);
  assert.match(arcade, /Pulse Lock/);
  assert.match(arcade, /Pixel Catch/);
  assert.match(arcade, /Copy Lights/);
  assert.match(arcade, /Hop Run/);
  assert.match(arcade, /One Putt/);
  assert.match(arcade, /Fuse Line/);
  assert.match(arcade, /BY ZINX/);
  assert.doesNotMatch(arcade, /[一-龥]/);
});
