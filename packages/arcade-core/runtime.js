(() => {
  "use strict";

  const modules = Array.isArray(window.VIBE_GAMES) ? window.VIBE_GAMES : [];
  const games = Object.fromEntries(modules.map((game) => [game.id, game]));
  const gameIds = modules.map((game) => game.id);
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const shelfView = document.getElementById("shelfView");
  const playView = document.getElementById("playView");
  const overlay = document.getElementById("overlay");
  const startPanel = document.getElementById("startPanel");
  const resultPanel = document.getElementById("resultPanel");
  const laneControls = document.getElementById("laneControls");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("highScore");
  const liveStatus = document.getElementById("liveStatus");
  const colors = { ink: "#183126", paper: "#f7f8f4", moss: "#2f7d5a", amber: "#e89538", coral: "#e55945", blue: "#4f87c7", white: "#ffffff" };

  let progress = loadFallback();
  let current = null;
  let activeGame = null;
  let running = false;
  let raf = 0;
  let lastTime = 0;
  let score = 0;
  let soundOn = false;
  let audioContext = null;

  for (const id of gameIds) progress.best[id] ||= 0;

  function loadFallback() {
    const empty = { best: {}, plays: 0 };
    try {
      const currentSave = localStorage.getItem("vibe-time-progress");
      const legacySave = localStorage.getItem("coding-breaks-progress");
      const value = JSON.parse(currentSave || legacySave || "null") || empty;
      return { best: value.best && typeof value.best === "object" ? value.best : {}, plays: Number(value.plays) || 0 };
    } catch { return empty; }
  }

  async function loadBridgeProgress() {
    try {
      if (!window.openai?.callTool) return;
      const response = await window.openai.callTool("load_progress", {});
      const remote = response?.structuredContent?.progress;
      if (!remote) return;
      for (const id of gameIds) progress.best[id] = Math.max(progress.best[id] || 0, Number(remote.best?.[id]) || 0);
      progress.plays = Math.max(progress.plays, Number(remote.plays) || 0);
      renderProgress();
    } catch { /* standalone Site keeps browser-local progress */ }
  }

  async function persist() {
    try { localStorage.setItem("vibe-time-progress", JSON.stringify(progress)); } catch {}
    try { await window.openai?.setWidgetState?.({ progress, current }); } catch {}
    try { await window.openai?.callTool?.("save_progress", { progress }); } catch {}
  }

  function renderCards() {
    const grid = document.getElementById("gameGrid");
    grid.replaceChildren();
    for (const game of modules) {
      const button = document.createElement("button");
      button.className = "game-card";
      button.type = "button";
      button.dataset.game = game.id;
      button.style.setProperty("--accent", game.accent);
      button.innerHTML = `<div class="card-art ${game.artClass || ""}" aria-hidden="true">${game.cardArt || ""}</div><div class="card-copy"><strong>${game.name}</strong><p>${game.description}</p><div class="card-meta"><span>${game.shortControl}</span><span class="best" data-best="${game.id}">Best 0</span></div></div>`;
      button.addEventListener("click", () => openGame(game.id));
      grid.append(button);
    }
  }

  function renderProgress() {
    document.querySelectorAll("[data-best]").forEach((el) => { el.textContent = `Best ${progress.best[el.dataset.best] || 0}`; });
    document.getElementById("storageLabel").textContent = `Local mode · ${progress.plays} ${progress.plays === 1 ? "round" : "rounds"} played`;
    if (current) bestEl.textContent = progress.best[current] || 0;
  }

  function openGame(id) {
    const game = games[id];
    if (!game) return;
    stopGame();
    current = id;
    shelfView.classList.add("hidden");
    playView.classList.add("active");
    document.getElementById("backButton").classList.add("visible");
    document.getElementById("brandMark").style.display = "none";
    document.getElementById("gameName").textContent = game.name;
    document.getElementById("gameKicker").textContent = game.kicker;
    document.getElementById("gameInstruction").textContent = game.instruction;
    document.getElementById("panelTitle").textContent = game.name;
    document.getElementById("panelText").textContent = game.panel;
    document.getElementById("gameGlyph").textContent = game.glyph;
    document.getElementById("gameGlyph").style.setProperty("--game-accent", game.accent);
    document.getElementById("controlHint").innerHTML = `<strong>Controls:</strong> ${game.hint}`;
    startPanel.style.setProperty("--game-accent", game.accent);
    resultPanel.style.setProperty("--game-accent", game.accent);
    laneControls.classList.toggle("visible", Boolean(game.laneControls));
    score = 0;
    updateScore();
    showStart();
    drawIdle(game.accent);
  }

  function quickPlay() {
    if (!gameIds.length) return;
    const options = current ? gameIds.filter((id) => id !== current) : gameIds;
    openGame(options[Math.floor(Math.random() * options.length)] || gameIds[0]);
  }

  function goShelf() {
    stopGame();
    current = null;
    activeGame = null;
    playView.classList.remove("active");
    shelfView.classList.remove("hidden");
    document.getElementById("backButton").classList.remove("visible");
    document.getElementById("brandMark").style.display = "grid";
    renderProgress();
  }

  function showStart() {
    overlay.classList.remove("hidden");
    startPanel.hidden = false;
    resultPanel.hidden = true;
  }

  function begin() {
    stopGame();
    score = 0;
    updateScore();
    overlay.classList.add("hidden");
    running = true;
    lastTime = performance.now();
    activeGame = games[current].create(makeApi());
    activeGame.start?.();
    canvas.focus({ preventScroll: true });
    raf = requestAnimationFrame(loop);
    liveStatus.textContent = `${games[current].name} started`;
    beep(390, .035);
  }

  function stopGame() {
    running = false;
    cancelAnimationFrame(raf);
    raf = 0;
    activeGame?.stop?.();
  }

  function finish(reason = "Round over") {
    if (!running) return;
    stopGame();
    progress.plays += 1;
    const isBest = score > (progress.best[current] || 0);
    progress.best[current] = Math.max(progress.best[current] || 0, score);
    bestEl.textContent = progress.best[current];
    document.getElementById("resultTitle").textContent = isBest ? "New high score!" : reason;
    document.getElementById("finalScore").textContent = score;
    startPanel.hidden = true;
    resultPanel.hidden = false;
    overlay.classList.remove("hidden");
    liveStatus.textContent = `${reason}. Score ${score}`;
    beep(isBest ? 620 : 190, .08);
    persist();
  }

  function setScore(value) { score = Math.max(0, Math.floor(value)); updateScore(); }
  function addScore(value = 1) { setScore(score + value); }
  function updateScore() { scoreEl.textContent = score; bestEl.textContent = progress.best[current] || 0; }

  function loop(now) {
    if (!running) return;
    const dt = Math.min((now - lastTime) / 1000, .04);
    lastTime = now;
    activeGame?.frame?.(dt, now);
    if (running) raf = requestAnimationFrame(loop);
  }

  function clear(fill = null) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  }
  function roundRect(x, y, w, h, r, fill) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.roundRect(x, y, w, h, rr); ctx.fillStyle = fill; ctx.fill();
  }
  function text(value, x, y, size = 16, color = colors.white, align = "left") {
    ctx.fillStyle = color;
    ctx.font = `800 ${size}px ui-monospace, SFMono-Regular, Consolas, monospace`;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  }
  function drawIdle(accent) {
    clear("#213c31");
    ctx.globalAlpha = .16;
    for (let i = 0; i < 18; i++) roundRect(30 + (i % 9) * 82, 48 + Math.floor(i / 9) * 258, 8, 8, 1, accent || colors.moss);
    ctx.globalAlpha = 1;
  }

  function makeApi() {
    return { canvas, ctx, colors, clear, roundRect, text, finish, setScore, addScore, getScore: () => score, beep };
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
  }

  function beep(frequency, duration) {
    if (!soundOn) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "square";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.028, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(); oscillator.stop(audioContext.currentTime + duration);
    } catch {}
  }

  document.getElementById("quickPlayButton").addEventListener("click", quickPlay);
  document.getElementById("startButton").addEventListener("click", begin);
  document.getElementById("againButton").addEventListener("click", begin);
  document.getElementById("changeButton").addEventListener("click", goShelf);
  document.getElementById("backButton").addEventListener("click", goShelf);
  canvas.addEventListener("pointerdown", (event) => { if (running) activeGame?.pointer?.(canvasPoint(event), event); });
  laneControls.querySelectorAll("button").forEach((button) => button.addEventListener("click", () => activeGame?.move?.(Number(button.dataset.move))));
  document.getElementById("soundButton").addEventListener("click", (event) => {
    soundOn = !soundOn;
    event.currentTarget.classList.toggle("sound-off", !soundOn);
    event.currentTarget.setAttribute("aria-label", soundOn ? "Turn sound off" : "Turn sound on");
    if (soundOn) beep(520, .05);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && current) { event.preventDefault(); goShelf(); return; }
    if (running) activeGame?.key?.(event);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && running) finish("Round paused"); });

  renderCards();
  renderProgress();
  loadBridgeProgress();
  const requested = window.openai?.toolOutput?.requestedGame || window.openai?.toolOutput?.structuredContent?.requestedGame;
  if (games[requested]) openGame(requested);
})();
