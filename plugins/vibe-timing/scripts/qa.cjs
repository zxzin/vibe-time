#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

(async () => {
  const installedChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const browser = await chromium.launch({ headless: true, ...(fs.existsSync(installedChrome) ? { executablePath: installedChrome } : {}) });
  const page = await browser.newPage({ viewport: { width: 920, height: 760 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });

  await page.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });
  await page.locator(".game-card").first().waitFor();
  if (await page.locator(".game-card").count() !== 12) throw new Error("Expected twelve game cards");
  if ((await page.locator("body").innerText()).trim().length < 100) throw new Error("Page appears blank");
  await page.screenshot({ path: path.resolve(__dirname, "../qa/arcade-desktop.png"), fullPage: true });

  const games = ["bugs", "stack", "dodge", "flap", "bricks", "orbit", "pulse", "catch", "lights", "hop", "putt", "fuse"];
  for (const game of games) {
    await page.locator(`[data-game="${game}"]`).click();
    await page.locator("#gameCanvas").click({ position: { x: 360, y: 200 } });
    if (!(await page.locator("#playView").getAttribute("class")).includes("active")) throw new Error(`${game} did not open`);
    if (game === "bricks") await page.screenshot({ path: path.resolve(__dirname, "../qa/brick-break-active.png"), fullPage: true });
    await page.locator("#backButton").click();
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "networkidle" });
  await page.screenshot({ path: path.resolve(__dirname, "../qa/arcade-mobile.png"), fullPage: true });
  if (errors.length) throw new Error(`Browser errors: ${errors.join(" | ")}`);
  console.log("VibeTiming browser QA passed: 12 cards, 12 game launches, desktop/mobile screenshots, no console errors.");
  await browser.close();
})().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
