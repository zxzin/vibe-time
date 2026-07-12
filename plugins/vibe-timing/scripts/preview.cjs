#!/usr/bin/env node

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const port = Number(process.env.PORT) || 4173;
const file = path.resolve(__dirname, "../ui/arcade.html");

http.createServer((request, response) => {
  if (request.url === "/favicon.ico") {
    response.writeHead(204, { "cache-control": "public, max-age=86400" });
    response.end();
    return;
  }
  if (request.url === "/" || request.url === "/arcade.html") {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    fs.createReadStream(file).pipe(response);
    return;
  }
  response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  response.end("Not found");
}).listen(port, "127.0.0.1", () => {
  process.stdout.write(`VibeTiming preview: http://127.0.0.1:${port}\n`);
});
