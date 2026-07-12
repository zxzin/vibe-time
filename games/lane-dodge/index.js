window.VIBE_GAMES.push({
  id: "dodge",
  name: "Lane Dodge",
  description: "Move left or right. Stay alive and keep scoring.",
  shortControl: "← → / Click",
  kicker: "Three-lane survival",
  instruction: "Move left or right. Do not crash.",
  panel: "Use the arrow keys, or click a lane, to dodge incoming blocks.",
  hint: "← → / Click a lane",
  glyph: "◆",
  accent: "#4f87c7",
  artClass: "dodge-art",
  cardArt: '<i class="meteor"></i><i class="meteor"></i><i class="ship"></i>',
  laneControls: true,
  create(api) {
    let state;

    function move(direction) {
      state.lane = Math.max(0, Math.min(2, state.lane + direction));
      api.beep(260 + state.lane * 60, .02);
    }

    function draw() {
      const { ctx, colors } = api;
      api.clear("#213c31");
      for (let lane = 1; lane < 3; lane++) {
        ctx.setLineDash([12, 14]); ctx.strokeStyle = "rgba(255,255,255,.13)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(lane * 240, 0); ctx.lineTo(lane * 240, 405); ctx.stroke();
      }
      ctx.setLineDash([]);
      state.obstacles.forEach((o) => { const x = o.lane * 240 + 76; api.roundRect(x, o.y, 88, o.h, 8, colors.blue); ctx.fillStyle = "rgba(255,255,255,.24)"; ctx.fillRect(x + 14, o.y + 10, 60, 5); });
      const px = state.lane * 240 + 89;
      ctx.beginPath(); ctx.moveTo(px + 31, 322); ctx.lineTo(px + 62, 379); ctx.lineTo(px, 379); ctx.closePath(); ctx.fillStyle = colors.moss; ctx.fill();
      api.roundRect(px + 15, 354, 32, 38, 7, colors.white); api.roundRect(px + 22, 365, 18, 10, 3, colors.ink);
      api.text(`${api.getScore()} CLEARED`, 24, 35, 15, "#c9d8d1");
    }

    return {
      start() { state = { lane: 1, obstacles: [], spawnIn: .65, time: 0 }; },
      frame(dt) {
        state.time += dt; state.spawnIn -= dt;
        const speed = Math.min(330, 175 + state.time * 5);
        if (state.spawnIn <= 0) {
          state.obstacles.push({ lane: Math.floor(Math.random() * 3), y: -55, h: 48, counted: false });
          state.spawnIn = Math.max(.35, .85 - state.time * .012);
        }
        state.obstacles.forEach((o) => { o.y += speed * dt; if (!o.counted && o.y > 360) { o.counted = true; api.addScore(1); api.beep(520, .012); } });
        const hit = state.obstacles.some((o) => o.lane === state.lane && o.y + o.h > 326 && o.y < 390);
        state.obstacles = state.obstacles.filter((o) => o.y < 440);
        draw();
        if (hit) api.finish("Crash!");
      },
      pointer({ x }) { state.lane = Math.max(0, Math.min(2, Math.floor(x / 240))); },
      move,
      key(event) {
        if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
      },
    };
  },
});
