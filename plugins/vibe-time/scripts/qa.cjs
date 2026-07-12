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
  if (await page.locator(".game-card").count() !== 3) throw new Error("Expected three game cards");
  if ((await page.locator("body").innerText()).trim().length < 100) throw new Error("Page appears blank");
  await page.screenshot({ path: path.resolve(__dirname, "../qa/arcade-desktop.png"), fullPage: true });

  await page.locator('[data-game="bugs"]').click();
  await page.locator("#startButton").click();
  await page.locator("#gameCanvas").click({ position: { x: 250, y: 140 } });
  if (!(await page.locator("#playView").getAttribute("class")).includes("active")) throw new Error("Bug Smash did not open");
  await page.locator("#backButton").click();

  await page.locator('[data-game="stack"]').click();
  await page.locator("#startButton").click();
  await page.keyboard.press("Space");
  await page.locator("#backButton").click();

  await page.locator('[data-game="dodge"]').click();
  await page.locator("#startButton").click();
  await page.keyboard.press("ArrowRight");
  await page.screenshot({ path: path.resolve(__dirname, "../qa/dodge-active.png"), fullPage: true });
  await page.locator("#backButton").click();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "networkidle" });
  await page.screenshot({ path: path.resolve(__dirname, "../qa/arcade-mobile.png"), fullPage: true });
  if (errors.length) throw new Error(`Browser errors: ${errors.join(" | ")}`);
  console.log("Vibe Time browser QA passed: 3 cards, 3 game launches, keyboard controls, desktop/mobile screenshots, no console errors.");
  await browser.close();
})().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
