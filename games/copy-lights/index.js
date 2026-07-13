window.VIBE_GAMES.push({
  id: "lights", name: "Copy Lights", description: "Watch the colors. Tap them back.", shortControl: "Click", kicker: "Tiny memory",
  instruction: "Copy the pattern and grab power flashes", panel: "Watch, copy, then tap the rare bonus light fast.", hint: "Click / Arrows + Space", glyph: "▦", accent: "#ee6258",
  artClass: "lights-art", cardArt: '<i class="light l1"></i><i class="light l2"></i><i class="light l3"></i><i class="light l4"></i>',
  create(api) {
    let s;
    const pads = [{ x: 178, y: 120, color: "coral" }, { x: 374, y: 120, color: "blue" }, { x: 178, y: 258, color: "moss" }, { x: 374, y: 258, color: "white" }];
    function nextRound() { s.sequence.push(Math.floor(Math.random() * 4)); s.phase = "show"; s.showIndex = 0; s.showClock = .52; s.active = -1; s.inputIndex = 0; s.clearText = ""; }
    function flashBits(index) { const p = pads[index]; for (let i = 0; i < 14; i++) s.bits.push({ x: p.x + 84, y: p.y + 50, vx: (Math.random() - .5) * 190, vy: (Math.random() - .5) * 150, life: .42, color: api.colors[p.color], size: 3 + i % 4 }); }
    function press(index) {
      if (s.dead) return;
      if (s.phase === "bonus") {
        const success = index === s.bonusIndex;
        if (success) { api.addScore(3); flashBits(index); s.clearText = "POWER LIGHT +3"; api.impact({ x: pads[index].x + 84, y: pads[index].y + 50, color: api.colors.moss, strength: 1.65, freeze: .025 }); api.beep(1020, .065); }
        else { s.clearText = "BONUS MISSED"; api.beep(180, .025); }
        s.phase = "pause"; s.pauseFor = .62; s.active = -1; s.bonusFor = 0; return;
      }
      if (s.phase !== "input") return;
      s.active = index; s.activeFor = .16;
      if (s.sequence[s.inputIndex] !== index) { s.dead = true; s.finishIn = .72; s.shake = 1; s.wrong = index; api.beep(115, .12); return; }
      flashBits(index); api.beep([410, 520, 640, 760][index], .035); s.inputIndex++;
      if (s.inputIndex === s.sequence.length) {
        const points = 1 + Math.floor(s.sequence.length / 4);
        api.addScore(points);
        const powerRound = s.sequence.length % 3 === 0;
        s.phase = powerRound ? "bonus" : "pause";
        s.pauseFor = .68;
        s.bonusIndex = powerRound ? Math.floor(Math.random() * 4) : -1;
        s.bonusFor = powerRound ? 1.25 : 0;
        s.active = powerRound ? s.bonusIndex : -1;
        s.clearText = powerRound ? "POWER LIGHT!" : s.sequence.length >= 8 ? `MEMORY FLOW +${points}` : `CLEAR +${points}`;
        pads.forEach((_, padIndex) => flashBits(padIndex));
        api.impact({ x: 360, y: 220, color: api.colors.white, strength: s.sequence.length >= 8 ? 1.8 : 1.15, freeze: s.sequence.length >= 8 ? .03 : .016 });
        api.beep(920 + Math.min(180, s.sequence.length * 12), .055);
      }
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
        if (s.phase === "bonus" && s.bonusIndex === i) { ctx.fillStyle = colors.white; ctx.fillRect(p.x + 77, p.y + 30, 14, 40); ctx.fillRect(p.x + 64, p.y + 43, 40, 14); }
      });
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.4); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1; ctx.restore();
      api.text(`${api.getScore()} ROUNDS`, 22, 31, 13, "#d8e3de"); api.text(s.phase === "show" ? "WATCH" : s.phase === "input" ? "YOUR TURN" : s.phase === "bonus" ? "BONUS" : "NICE", 698, 31, 12, s.phase === "input" || s.phase === "bonus" ? colors.moss : colors.blue, "right");
      if (s.phase === "input") api.text(`${s.inputIndex + 1} / ${s.sequence.length}`, 360, 401, 13, colors.white, "center");
      if (s.clearText) api.text(s.clearText, 360, 91, 15, colors.moss, "center");
    }
    return {
      start() { s = { sequence: [], phase: "pause", pauseFor: .45, showIndex: 0, showClock: 0, active: -1, activeFor: 0, inputIndex: 0, cursor: 0, bonusIndex: -1, bonusFor: 0, bits: [], dead: false, finishIn: 0, shake: 0, wrong: -1, clearText: "" }; },
      frame(dt) {
        s.shake = Math.max(0, s.shake - dt * 6); s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }); s.bits = s.bits.filter((p) => p.life > 0);
        if (s.dead) { s.finishIn -= dt; draw(); if (s.finishIn <= 0) api.finish("Wrong light"); return; }
        if (s.activeFor > 0) { s.activeFor -= dt; if (s.activeFor <= 0 && s.phase === "input") s.active = -1; }
        if (s.phase === "pause") { s.pauseFor -= dt; if (s.pauseFor <= 0) nextRound(); }
        else if (s.phase === "bonus") { s.bonusFor -= dt; if (s.bonusFor <= 0) { s.phase = "pause"; s.pauseFor = .5; s.active = -1; s.clearText = "BONUS GONE"; } }
        else if (s.phase === "show") { s.showClock -= dt; if (s.showClock <= 0) { if (s.active === -1) { if (s.showIndex >= s.sequence.length) { s.phase = "input"; s.active = -1; } else { s.active = s.sequence[s.showIndex]; api.beep([410, 520, 640, 760][s.active], .03); s.showClock = Math.max(.22, .39 - s.sequence.length * .012); } } else { s.active = -1; s.showIndex++; s.showClock = Math.max(.11, .2 - s.sequence.length * .006); } } }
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
