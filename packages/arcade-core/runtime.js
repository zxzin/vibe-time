(() => {
  "use strict";

  const modules = Array.isArray(window.VIBE_GAMES) ? window.VIBE_GAMES : [];
  const games = Object.fromEntries(modules.map((game) => [game.id, game]));
  const gameIds = modules.map((game) => game.id);
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const shelfView = document.getElementById("shelfView");
  const statsView = document.getElementById("statsView");
  const playView = document.getElementById("playView");
  const overlay = document.getElementById("overlay");
  const resultPanel = document.getElementById("resultPanel");
  const laneControls = document.getElementById("laneControls");
  const stageWrap = document.getElementById("stageWrap");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("highScore");
  const liveStatus = document.getElementById("liveStatus");
  const statsButton = document.getElementById("statsButton");
  const colors = { ink: "#183126", paper: "#f7f8f4", moss: "#2f7d5a", amber: "#e89538", coral: "#e55945", blue: "#4f87c7", white: "#ffffff" };
  const MAX_HISTORY = 120;
  const TOP_RUNS = 5;
  const STORAGE_KEY = "vibe-timing-progress";
  const LEGACY_STORAGE_KEYS = ["vibe-time-progress", "coding-breaks-progress"];

  let progress = loadFallback();
  let current = null;
  let activeGame = null;
  let running = false;
  let raf = 0;
  let lastTime = 0;
  let score = 0;
  let soundOn = false;
  let audioContext = null;
  let roundStartedAt = 0;
  let statsSelectedGame = null;
  let juice = makeJuiceState();
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;

  progress = normalizeProgress(progress);

  function loadFallback() {
    try {
      const currentSave = localStorage.getItem(STORAGE_KEY);
      const legacySave = LEGACY_STORAGE_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
      return JSON.parse(currentSave || legacySave || "null") || {};
    } catch { return {}; }
  }

  function safeNumber(value, max = 1e9) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.min(max, Math.floor(number))) : 0;
  }

  function normalizeRun(value) {
    if (!value || !gameIds.includes(value.game)) return null;
    const endedAt = safeNumber(value.endedAt, 9e15) || Date.now();
    return {
      id: String(value.id || `${endedAt}-${value.game}-${safeNumber(value.score)}`).slice(0, 96),
      game: value.game,
      score: safeNumber(value.score),
      seconds: safeNumber(value.seconds, 86400),
      endedAt,
    };
  }

  function sortRuns(runs) {
    return [...runs].sort((a, b) => b.score - a.score || a.seconds - b.seconds || b.endedAt - a.endedAt);
  }

  function uniqueRuns(runs) {
    const seen = new Set();
    return runs.filter((run) => run && !seen.has(run.id) && seen.add(run.id));
  }

  function normalizeProgress(value = {}) {
    const history = uniqueRuns((Array.isArray(value.history) ? value.history : []).map(normalizeRun).filter(Boolean))
      .sort((a, b) => b.endedAt - a.endedAt)
      .slice(0, MAX_HISTORY);
    const best = {};
    const byGame = {};
    for (const id of gameIds) {
      const savedBest = safeNumber(value.best?.[id]);
      const saved = value.byGame?.[id] || {};
      const historyRuns = history.filter((run) => run.game === id);
      const savedTop = Array.isArray(saved.topRuns) ? saved.topRuns.map(normalizeRun).filter((run) => run?.game === id) : [];
      const topRuns = sortRuns(uniqueRuns([...historyRuns, ...savedTop])).slice(0, TOP_RUNS);
      const historySeconds = historyRuns.reduce((sum, run) => sum + run.seconds, 0);
      const historyScore = historyRuns.reduce((sum, run) => sum + run.score, 0);
      const record = Math.max(savedBest, safeNumber(saved.best), topRuns[0]?.score || 0);
      const recordRun = topRuns.find((run) => run.score === record);
      best[id] = record;
      byGame[id] = {
        plays: Math.max(safeNumber(saved.plays), historyRuns.length),
        totalSeconds: Math.max(safeNumber(saved.totalSeconds, 1e12), historySeconds),
        totalScore: Math.max(safeNumber(saved.totalScore, 1e12), historyScore),
        best: record,
        bestSeconds: recordRun?.seconds || safeNumber(saved.bestSeconds, 86400),
        lastPlayedAt: Math.max(safeNumber(saved.lastPlayedAt, 9e15), historyRuns[0]?.endedAt || 0),
        topRuns,
      };
    }
    return {
      schemaVersion: 2,
      best,
      plays: Math.max(safeNumber(value.plays, 1e12), history.length, Object.values(byGame).reduce((sum, item) => sum + item.plays, 0)),
      totalSeconds: Math.max(safeNumber(value.totalSeconds, 1e12), Object.values(byGame).reduce((sum, item) => sum + item.totalSeconds, 0)),
      totalScore: Math.max(safeNumber(value.totalScore, 1e12), Object.values(byGame).reduce((sum, item) => sum + item.totalScore, 0)),
      byGame,
      history,
    };
  }

  function mergeProgress(left, right) {
    const a = normalizeProgress(left);
    const b = normalizeProgress(right);
    const byGame = {};
    for (const id of gameIds) {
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
      best: Object.fromEntries(gameIds.map((id) => [id, Math.max(a.best[id], b.best[id])])),
      plays: Math.max(a.plays, b.plays),
      totalSeconds: Math.max(a.totalSeconds, b.totalSeconds),
      totalScore: Math.max(a.totalScore, b.totalScore),
      byGame,
      history: uniqueRuns([...a.history, ...b.history]).sort((x, y) => y.endedAt - x.endedAt).slice(0, MAX_HISTORY),
    });
  }

  async function loadBridgeProgress() {
    try {
      if (!window.openai?.callTool) return;
      const response = await window.openai.callTool("load_progress", {});
      const remote = response?.structuredContent?.progress;
      if (!remote) return;
      progress = mergeProgress(progress, remote);
      renderProgress();
      await persist();
    } catch { /* standalone Site keeps browser-local progress */ }
  }

  async function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch {}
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
      button.setAttribute("aria-label", `Play ${game.name}`);
      button.title = `Play ${game.name}`;
      button.style.setProperty("--accent", game.accent);
      button.innerHTML = `<div class="card-art ${game.artClass || ""}" aria-hidden="true">${game.cardArt || ""}</div><div class="card-copy"><strong>${game.name}</strong><span class="best" data-best="${game.id}">Best 0</span></div>`;
      button.addEventListener("click", () => openGame(game.id));
      grid.append(button);
    }
  }

  function renderProgress() {
    document.querySelectorAll("[data-best]").forEach((el) => { el.textContent = `Best ${progress.best[el.dataset.best] || 0}`; });
    if (current) bestEl.textContent = progress.best[current] || 0;
    if (statsView.classList.contains("active")) renderStats();
  }

  function formatRunTime(seconds) {
    const value = safeNumber(seconds, 86400);
    return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
  }

  function formatTotalTime(seconds) {
    const value = safeNumber(seconds, 1e12);
    if (value < 60) return `${value}s`;
    if (value < 3600) return `${Math.floor(value / 60)}m`;
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
  }

  function rankRow({ rank, game, score, seconds, best = false }) {
    const row = document.createElement("div");
    row.className = `rank-row${best ? " is-best" : ""}`;
    const number = document.createElement("span");
    number.className = "rank-number";
    number.textContent = String(rank).padStart(2, "0");
    const gameName = document.createElement("span");
    gameName.className = "rank-game";
    gameName.textContent = games[game]?.name || game;
    const scoreValue = document.createElement("span");
    scoreValue.className = "rank-score";
    scoreValue.textContent = `${score} pts`;
    const time = document.createElement("span");
    time.className = "rank-time";
    time.textContent = seconds ? formatRunTime(seconds) : "—";
    row.append(number, gameName, scoreValue, time);
    return row;
  }

  function emptyRank(message) {
    const empty = document.createElement("div");
    empty.className = "rank-empty";
    empty.textContent = message;
    return empty;
  }

  function renderStats() {
    document.getElementById("totalPlayTime").textContent = formatTotalTime(progress.totalSeconds);
    document.getElementById("totalRounds").textContent = String(progress.plays);
    document.getElementById("totalScore").textContent = String(progress.totalScore);
    const filter = document.getElementById("statsGameFilter");
    if (!filter.options.length) {
      for (const game of modules) {
        const option = document.createElement("option");
        option.value = game.id;
        option.textContent = game.name;
        filter.append(option);
      }
    }
    const recentGame = progress.history[0]?.game;
    statsSelectedGame = games[statsSelectedGame] ? statsSelectedGame : recentGame || gameIds[0];
    filter.value = statsSelectedGame;
    const topList = document.getElementById("topRunsList");
    const recentList = document.getElementById("recentRunsList");
    topList.replaceChildren();
    recentList.replaceChildren();
    const topRuns = progress.byGame[statsSelectedGame]?.topRuns || [];
    if (topRuns.length) topRuns.forEach((run, index) => topList.append(rankRow({ rank: index + 1, ...run, best: index === 0 })));
    else if (progress.best[statsSelectedGame]) topList.append(rankRow({ rank: 1, game: statsSelectedGame, score: progress.best[statsSelectedGame], seconds: progress.byGame[statsSelectedGame]?.bestSeconds, best: true }));
    else topList.append(emptyRank("Finish a round to set your first record."));
    const recentRuns = progress.history.slice(0, TOP_RUNS);
    if (recentRuns.length) recentRuns.forEach((run, index) => recentList.append(rankRow({ rank: index + 1, ...run })));
    else recentList.append(emptyRank("Your latest rounds will appear here."));
  }

  function openStats() {
    const tracked = stopGame({ trackAbandon: true });
    current = null;
    activeGame = null;
    shelfView.classList.add("hidden");
    playView.classList.remove("active");
    statsView.classList.add("active");
    document.getElementById("backButton").classList.add("visible");
    document.getElementById("brandMark").style.display = "none";
    statsButton.classList.add("is-hidden");
    renderStats();
    liveStatus.textContent = "Personal leaderboard opened";
    if (tracked) persist();
  }

  function openGame(id) {
    const game = games[id];
    if (!game) return;
    const tracked = stopGame({ trackAbandon: true });
    current = id;
    shelfView.classList.add("hidden");
    statsView.classList.remove("active");
    playView.classList.add("active");
    document.getElementById("backButton").classList.add("visible");
    document.getElementById("brandMark").style.display = "none";
    statsButton.classList.add("is-hidden");
    document.getElementById("gameName").textContent = game.name;
    document.getElementById("gameKicker").textContent = game.kicker;
    document.getElementById("gameInstruction").textContent = game.instruction;
    document.getElementById("controlHint").innerHTML = `<strong>Controls:</strong> ${game.hint}`;
    resultPanel.style.setProperty("--game-accent", game.accent);
    laneControls.classList.toggle("visible", Boolean(game.laneControls));
    score = 0;
    updateScore();
    drawIdle(game.accent);
    begin();
    if (tracked) persist();
  }

  function quickPlay() {
    if (!gameIds.length) return;
    const options = current ? gameIds.filter((id) => id !== current) : gameIds;
    openGame(options[Math.floor(Math.random() * options.length)] || gameIds[0]);
  }

  function goShelf() {
    const tracked = stopGame({ trackAbandon: true });
    current = null;
    activeGame = null;
    playView.classList.remove("active");
    statsView.classList.remove("active");
    shelfView.classList.remove("hidden");
    document.getElementById("backButton").classList.remove("visible");
    document.getElementById("brandMark").style.display = "grid";
    statsButton.classList.remove("is-hidden");
    liveStatus.textContent = "";
    renderProgress();
    if (tracked) persist();
  }

  function begin() {
    const tracked = stopGame({ trackAbandon: true });
    score = 0;
    juice = makeJuiceState();
    updateScore();
    resultPanel.hidden = true;
    overlay.classList.add("hidden");
    running = true;
    lastTime = performance.now();
    roundStartedAt = lastTime;
    activeGame = games[current].create(makeApi());
    activeGame.start?.();
    canvas.focus({ preventScroll: true });
    raf = requestAnimationFrame(loop);
    liveStatus.textContent = `${games[current].name} started`;
    beep(390, .035);
    if (tracked) persist();
  }

  function stopGame({ trackAbandon = false } = {}) {
    let tracked = false;
    if (running && trackAbandon && current && roundStartedAt) {
      const seconds = Math.max(1, Math.round((performance.now() - roundStartedAt) / 1000));
      progress.totalSeconds += seconds;
      progress.byGame[current].totalSeconds += seconds;
      tracked = true;
    }
    running = false;
    cancelAnimationFrame(raf);
    raf = 0;
    activeGame?.stop?.();
    roundStartedAt = 0;
    return tracked;
  }

  function recordRun(gameId, runScore, seconds) {
    const endedAt = Date.now();
    const run = {
      id: globalThis.crypto?.randomUUID?.() || `${endedAt}-${gameId}-${Math.random().toString(36).slice(2, 9)}`,
      game: gameId,
      score: safeNumber(runScore),
      seconds: safeNumber(seconds, 86400),
      endedAt,
    };
    progress.plays += 1;
    progress.totalSeconds += run.seconds;
    progress.totalScore += run.score;
    const gameStats = progress.byGame[gameId];
    const previousBest = gameStats.best;
    gameStats.plays += 1;
    gameStats.totalSeconds += run.seconds;
    gameStats.totalScore += run.score;
    gameStats.lastPlayedAt = endedAt;
    gameStats.best = Math.max(gameStats.best, run.score);
    progress.best[gameId] = gameStats.best;
    progress.history = [run, ...progress.history.filter((item) => item.id !== run.id)].slice(0, MAX_HISTORY);
    const gameRuns = sortRuns(progress.history.filter((item) => item.game === gameId));
    gameStats.topRuns = gameRuns.slice(0, TOP_RUNS);
    const bestRun = gameStats.topRuns[0];
    gameStats.bestSeconds = bestRun?.seconds || gameStats.bestSeconds;
    return { run, rank: gameRuns.findIndex((item) => item.id === run.id) + 1, total: gameRuns.length, isBest: run.score > previousBest };
  }

  function finish(reason = "Round over") {
    if (!running) return;
    const gameId = current;
    const seconds = Math.max(1, Math.round((performance.now() - roundStartedAt) / 1000));
    stopGame();
    const result = recordRun(gameId, score, seconds);
    bestEl.textContent = progress.best[current];
    document.getElementById("resultTitle").textContent = result.isBest ? "New high score!" : reason;
    document.getElementById("finalScore").textContent = score;
    document.getElementById("finalTime").textContent = formatRunTime(seconds);
    document.getElementById("personalRank").textContent = `#${result.rank}`;
    resultPanel.hidden = false;
    overlay.classList.remove("hidden");
    liveStatus.textContent = `${reason}. Score ${score}`;
    beep(result.isBest ? 620 : 190, .08);
    persist();
  }

  function setScore(value) { score = Math.max(0, Math.floor(value)); updateScore(); }
  function addScore(value = 1) {
    setScore(score + value);
    if (value > 0) {
      scoreEl.classList.remove("is-punched");
      void scoreEl.offsetWidth;
      scoreEl.classList.add("is-punched");
    }
  }
  function updateScore() { scoreEl.textContent = score; bestEl.textContent = progress.best[current] || 0; }

  function makeJuiceState() {
    return { freeze: 0, flash: 0, color: colors.white, x: 360, y: 220, ring: 0, particles: [] };
  }

  function impact({ x = 360, y = 220, color = colors.white, strength = 1, freeze = .012 } = {}) {
    const power = Math.max(.35, Math.min(2, Number(strength) || 1));
    juice.x = Number.isFinite(x) ? x : 360;
    juice.y = Number.isFinite(y) ? y : 220;
    juice.color = color || colors.white;
    juice.flash = Math.max(juice.flash, .07 + power * .035);
    juice.ring = Math.max(juice.ring, .18 + power * .08);
    if (!reducedMotion) juice.freeze = Math.max(juice.freeze, Math.min(.035, Math.max(0, freeze)));
    const count = reducedMotion ? 0 : Math.round(5 + power * 6);
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + Math.random() * .2;
      const speed = 70 + Math.random() * 110 * power;
      juice.particles.push({
        x: juice.x,
        y: juice.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: .22 + Math.random() * .18,
        maxLife: .4,
        size: 3 + i % 3,
        color: i % 4 === 0 ? colors.white : juice.color,
      });
    }
    stageWrap.classList.remove("is-impact");
    void stageWrap.offsetWidth;
    stageWrap.classList.add("is-impact");
  }

  function drawJuice(dt) {
    juice.flash = Math.max(0, juice.flash - dt * 1.9);
    juice.ring = Math.max(0, juice.ring - dt);
    juice.particles.forEach((particle) => {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 120 * dt;
    });
    juice.particles = juice.particles.filter((particle) => particle.life > 0);

    ctx.save();
    if (juice.flash > 0) {
      ctx.globalAlpha = Math.min(.16, juice.flash);
      ctx.fillStyle = juice.color;
      ctx.fillRect(0, 0, canvas.width, 5);
      ctx.fillRect(0, canvas.height - 5, canvas.width, 5);
      ctx.fillRect(0, 0, 5, canvas.height);
      ctx.fillRect(canvas.width - 5, 0, 5, canvas.height);
    }
    if (juice.ring > 0) {
      const progress = 1 - juice.ring / .34;
      const size = 24 + Math.max(0, progress) * 42;
      ctx.globalAlpha = Math.min(1, juice.ring * 4);
      ctx.strokeStyle = juice.color;
      ctx.lineWidth = 3;
      ctx.strokeRect(Math.round(juice.x - size / 2), Math.round(juice.y - size / 2), Math.round(size), Math.round(size));
    }
    juice.particles.forEach((particle) => {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.fillRect(Math.round(particle.x), Math.round(particle.y), particle.size, particle.size);
    });
    ctx.restore();
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min((now - lastTime) / 1000, .04);
    lastTime = now;
    const frozen = juice.freeze > 0;
    juice.freeze = Math.max(0, juice.freeze - dt);
    activeGame?.frame?.(frozen ? 0 : dt, now);
    if (running) drawJuice(dt);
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
    return { canvas, ctx, colors, clear, roundRect, text, finish, setScore, addScore, getScore: () => score, beep, impact };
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
  statsButton.addEventListener("click", openStats);
  document.getElementById("statsGameFilter").addEventListener("change", (event) => { statsSelectedGame = event.currentTarget.value; renderStats(); });
  document.getElementById("againButton").addEventListener("click", begin);
  document.getElementById("changeButton").addEventListener("click", goShelf);
  document.getElementById("backButton").addEventListener("click", goShelf);
  canvas.addEventListener("pointerdown", (event) => { if (running) activeGame?.pointer?.(canvasPoint(event), event); });
  canvas.addEventListener("pointermove", (event) => { if (running) activeGame?.pointerMove?.(canvasPoint(event), event); });
  laneControls.querySelectorAll("button").forEach((button) => button.addEventListener("click", () => activeGame?.move?.(Number(button.dataset.move))));
  document.getElementById("soundButton").addEventListener("click", (event) => {
    soundOn = !soundOn;
    event.currentTarget.classList.toggle("sound-off", !soundOn);
    event.currentTarget.setAttribute("aria-label", soundOn ? "Turn sound off" : "Turn sound on");
    if (soundOn) beep(520, .05);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && current) { event.preventDefault(); goShelf(); return; }
    if (event.repeat && (event.code === "Space" || event.code === "Enter")) return;
    if (running) activeGame?.key?.(event);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && running) finish("Round paused"); });

  renderCards();
  renderProgress();
  loadBridgeProgress();
  const requested = window.openai?.toolOutput?.requestedGame
    || window.openai?.toolOutput?.structuredContent?.requestedGame
    || new URLSearchParams(window.location.search).get("game");
  if (games[requested]) openGame(requested);
})();
