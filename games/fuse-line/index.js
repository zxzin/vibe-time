window.VIBE_GAMES.push({
  id: "fuse", name: "Fuse Line", description: "Tap when the two signals meet.", shortControl: "Click / Space", kicker: "Meet in the middle",
  instruction: "Fuse charged cores for bonus time", panel: "Meet at the core. Narrow blue cores add time and points.", hint: "Click / Space", glyph: "◆", accent: "#4f87c7",
  artClass: "fuse-art", cardArt: '<i class="fuse-track"></i><i class="fuse-node left"></i><i class="fuse-node right"></i><i class="fuse-core"></i>',
  create(api) {
    let s;
    function reset() { const spread = Math.random() * 28; s.left = 75 - spread; s.right = 645 + spread; s.powerCore = s.forcePower || Math.random() < .27; s.forcePower = false; const base = Math.min(330, 150 + s.streak * 13 + (30 - Math.min(30, s.time)) * 2.2); s.leftSpeed = base * (.92 + Math.random() * .16); s.rightSpeed = base * (.92 + Math.random() * .16); }
    function tap() {
      if (s.time <= 0 || s.inputLock > 0) return; s.inputLock = .12; const miss = Math.max(Math.abs(s.left - 360), Math.abs(s.right - 360)); const hit = miss <= (s.powerCore ? 24 : 34);
      if (hit) { const powered = s.powerCore; const perfect = miss <= (powered ? 8 : 11); s.streak++; const overdrive = s.streak % 4 === 0; const points = (perfect ? 3 : 1) + (overdrive ? 4 : 0) + (powered ? 3 : 0); if (powered) s.time = Math.min(34, s.time + 2.5); s.feedback = powered ? `POWER CORE +${points} / TIME +2` : overdrive ? `OVERDRIVE +${points}` : (perfect ? "PERFECT +3" : "FUSED +1"); s.feedbackFor = powered ? .65 : .46; api.addScore(points); api.impact({ x: 360, y: 230, color: powered ? api.colors.blue : perfect ? api.colors.white : api.colors.moss, strength: powered || overdrive ? 2 : (perfect ? 1.55 : 1), freeze: powered || overdrive ? .032 : (perfect ? .022 : .01) }); api.beep(powered || overdrive ? 1040 : (perfect ? 900 : 650), .055); for (let i = 0; i < 18; i++) s.bits.push({ x: 360, y: 230, vx: (Math.random() - .5) * 220, vy: (Math.random() - .5) * 170, life: .44, color: [api.colors.coral, api.colors.blue, api.colors.moss, api.colors.white][i % 4], size: 3 + i % 4 }); }
      else { s.streak = 0; s.feedback = s.left < 326 || s.right > 394 ? "EARLY" : "LATE"; s.feedbackFor = .36; s.shake = 1; api.beep(125, .06); }
      reset();
    }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f"); ctx.save(); if (s.shake) ctx.translate((Math.random() - .5) * 8 * s.shake, 0);
      ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(54, 184, 612, 92); ctx.fillStyle = colors.ink; ctx.fillRect(74, 224, 572, 12); ctx.fillStyle = "rgba(255,255,255,.13)"; for (let x = 78; x < 646; x += 28) ctx.fillRect(x, 220, 3, 20);
      const coreW = s.powerCore ? 20 : 28; ctx.fillStyle = colors.white; ctx.fillRect(360 - coreW / 2, 199, coreW, 62); ctx.fillStyle = s.powerCore ? colors.blue : colors.moss; ctx.fillRect(360 - coreW / 4, 206, coreW / 2, 48); if (s.powerCore) { ctx.fillStyle = colors.white; ctx.fillRect(356, 218, 8, 24); ctx.fillRect(350, 226, 20, 8); } ctx.fillStyle = colors.coral; ctx.fillRect(s.left - 14, 212, 28, 36); ctx.fillStyle = colors.blue; ctx.fillRect(s.right - 14, 212, 28, 36); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(s.left - 8, 218, 7, 7); ctx.fillRect(s.right + 1, 218, 7, 7);
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.3); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1; ctx.restore();
      api.text(`${api.getScore()} FUSES`, 22, 31, 13, "#d8e3de"); api.text(`${Math.ceil(s.time)} SEC`, 698, 31, 12, colors.blue, "right"); api.text(`STREAK ${s.streak}`, 360, 334, 13, s.streak ? colors.moss : "#81918a", "center");
      if (s.powerCore) api.text("POWER CORE", 360, 178, 11, colors.blue, "center");
      if (s.feedbackFor > 0) api.text(s.feedback, 360, 154, 15, s.feedback.includes("+") ? colors.white : colors.coral, "center");
    }
    return {
      start() { s = { left: 75, right: 645, leftSpeed: 150, rightSpeed: 150, powerCore: false, forcePower: true, time: 30, streak: 0, inputLock: 0, feedback: "", feedbackFor: 0, shake: 0, bits: [] }; reset(); },
      frame(dt) { s.time -= dt; s.inputLock = Math.max(0, s.inputLock - dt); s.shake = Math.max(0, s.shake - dt * 7); s.feedbackFor = Math.max(0, s.feedbackFor - dt); s.left += s.leftSpeed * dt; s.right -= s.rightSpeed * dt; if (s.left > 394 || s.right < 326) { s.streak = 0; s.feedback = "TOO LATE"; s.feedbackFor = .32; reset(); api.beep(110, .016); } s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }); s.bits = s.bits.filter((p) => p.life > 0); draw(); if (s.time <= 0) api.finish("Fuse cooled"); },
      pointer() { tap(); }, key(event) { if (event.code === "Space") { event.preventDefault(); tap(); } },
    };
  },
});
