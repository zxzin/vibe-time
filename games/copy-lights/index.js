window.VIBE_GAMES.push({
  id: "lights", name: "Copy Lights", description: "Watch the colors. Tap them back.", shortControl: "Click", kicker: "Tiny memory",
  instruction: "Copy the light pattern", panel: "Watch. Then tap the same colors.", hint: "Click / Arrows + Space", glyph: "▦", accent: "#ee6258",
  artClass: "lights-art", cardArt: '<i class="light l1"></i><i class="light l2"></i><i class="light l3"></i><i class="light l4"></i>',
  create(api) {
    let s;
    const pads = [{ x: 178, y: 120, color: "coral" }, { x: 374, y: 120, color: "blue" }, { x: 178, y: 258, color: "moss" }, { x: 374, y: 258, color: "white" }];
    function nextRound() { s.sequence.push(Math.floor(Math.random() * 4)); s.phase = "show"; s.showIndex = 0; s.showClock = .55; s.active = -1; s.inputIndex = 0; }
    function flashBits(index) { const p = pads[index]; for (let i = 0; i < 14; i++) s.bits.push({ x: p.x + 84, y: p.y + 50, vx: (Math.random() - .5) * 190, vy: (Math.random() - .5) * 150, life: .42, color: api.colors[p.color], size: 3 + i % 4 }); }
    function press(index) {
      if (s.phase !== "input" || s.dead) return;
      s.active = index; s.activeFor = .16;
      if (s.sequence[s.inputIndex] !== index) { s.dead = true; s.finishIn = .72; s.shake = 1; s.wrong = index; api.beep(115, .12); return; }
      flashBits(index); api.beep([410, 520, 640, 760][index], .035); s.inputIndex++;
      if (s.inputIndex === s.sequence.length) { api.addScore(1); s.phase = "pause"; s.pauseFor = .72; api.beep(920, .045); }
    }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f");
      ctx.save(); if (s.shake) ctx.translate((Math.random() - .5) * 9 * s.shake, (Math.random() - .5) * 5 * s.shake);
      pads.forEach((p, i) => {
        const on = s.active === i; ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(p.x + 6, p.y + 7, 168, 100);
        ctx.fillStyle = on ? colors[p.color] : "#1b3b31"; ctx.fillRect(p.x, p.y, 168, 100);
        ctx.fillStyle = on ? colors[p.color] : "rgba(255,255,255,.1)"; ctx.fillRect(p.x + 9, p.y + 9, 150, 7);
        ctx.fillStyle = on ? "rgba(255,255,255,.42)" : colors[p.color]; ctx.fillRect(p.x + 68, p.y + 34, 32, 32);
        if (s.cursor === i && s.phase === "input") { ctx.strokeStyle = colors.white; ctx.lineWidth = 4; ctx.strokeRect(p.x - 6, p.y - 6, 180, 112); }
        if (s.wrong === i) { ctx.fillStyle = colors.coral; ctx.fillRect(p.x - 7, p.y - 7, 14, 14); ctx.fillRect(p.x + 161, p.y + 93, 14, 14); }
      });
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.4); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1; ctx.restore();
      api.text(`${api.getScore()} ROUNDS`, 22, 31, 13, "#d8e3de"); api.text(s.phase === "show" ? "WATCH" : s.phase === "input" ? "YOUR TURN" : "NICE", 698, 31, 12, s.phase === "input" ? colors.moss : colors.blue, "right");
      if (s.phase === "input") api.text(`${s.inputIndex + 1} / ${s.sequence.length}`, 360, 401, 13, colors.white, "center");
    }
    return {
      start() { s = { sequence: [], phase: "pause", pauseFor: .45, showIndex: 0, showClock: 0, active: -1, activeFor: 0, inputIndex: 0, cursor: 0, bits: [], dead: false, finishIn: 0, shake: 0, wrong: -1 }; },
      frame(dt) {
        s.shake = Math.max(0, s.shake - dt * 6); s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }); s.bits = s.bits.filter((p) => p.life > 0);
        if (s.dead) { s.finishIn -= dt; draw(); if (s.finishIn <= 0) api.finish("Wrong light"); return; }
        if (s.activeFor > 0) { s.activeFor -= dt; if (s.activeFor <= 0 && s.phase === "input") s.active = -1; }
        if (s.phase === "pause") { s.pauseFor -= dt; if (s.pauseFor <= 0) nextRound(); }
        else if (s.phase === "show") { s.showClock -= dt; if (s.showClock <= 0) { if (s.active === -1) { if (s.showIndex >= s.sequence.length) { s.phase = "input"; s.active = -1; } else { s.active = s.sequence[s.showIndex]; api.beep([410, 520, 640, 760][s.active], .03); s.showClock = .38; } } else { s.active = -1; s.showIndex++; s.showClock = .2; } } }
        draw();
      },
      pointer({ x, y }) { const index = pads.findIndex((p) => x >= p.x && x <= p.x + 168 && y >= p.y && y <= p.y + 100); if (index >= 0) { s.cursor = index; press(index); } },
      key(event) {
        if (event.code === "ArrowLeft" || event.code === "ArrowRight") { event.preventDefault(); s.cursor = (s.cursor + (event.code === "ArrowLeft" ? 3 : 1)) % 4; }
        if (event.code === "ArrowUp" || event.code === "ArrowDown") { event.preventDefault(); s.cursor = (s.cursor + 2) % 4; }
        if (event.code === "Space" || event.code === "Enter") { event.preventDefault(); press(s.cursor); }
      },
    };
  },
});
