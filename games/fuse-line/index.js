window.VIBE_GAMES.push({
  id: "fuse", name: "Fuse Line", description: "Tap when the two signals meet.", shortControl: "Click / Space", kicker: "Meet in the middle",
  instruction: "Fuse the moving signals", panel: "Tap when both pixels touch the core.", hint: "Click / Space", glyph: "◆", accent: "#4f87c7",
  artClass: "fuse-art", cardArt: '<i class="fuse-track"></i><i class="fuse-node left"></i><i class="fuse-node right"></i><i class="fuse-core"></i>',
  create(api) {
    let s;
    function reset() { const spread = (Math.random() - .5) * 46; s.left = 75 + spread; s.right = 645 - spread; s.speed = Math.min(330, 150 + s.streak * 13 + (30 - s.time) * 2.2); }
    function tap() {
      if (s.time <= 0 || s.inputLock > 0) return; s.inputLock = .12; const gap = s.right - s.left; const hit = gap >= -12 && gap <= 46;
      if (hit) { const perfect = Math.abs(gap - 14) < 8; s.streak++; s.feedback = perfect ? "PERFECT +3" : "FUSED +1"; s.feedbackFor = .42; api.addScore(perfect ? 3 : 1); api.beep(perfect ? 900 : 650, .045); for (let i = 0; i < 18; i++) s.bits.push({ x: (s.left + s.right) / 2, y: 230, vx: (Math.random() - .5) * 220, vy: (Math.random() - .5) * 170, life: .44, color: [api.colors.coral, api.colors.blue, api.colors.moss, api.colors.white][i % 4], size: 3 + i % 4 }); }
      else { s.streak = 0; s.feedback = gap > 46 ? "EARLY" : "LATE"; s.feedbackFor = .36; s.shake = 1; api.beep(125, .06); }
      reset();
    }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f"); ctx.save(); if (s.shake) ctx.translate((Math.random() - .5) * 8 * s.shake, 0);
      ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(54, 184, 612, 92); ctx.fillStyle = colors.ink; ctx.fillRect(74, 224, 572, 12); ctx.fillStyle = "rgba(255,255,255,.13)"; for (let x = 78; x < 646; x += 28) ctx.fillRect(x, 220, 3, 20);
      ctx.fillStyle = colors.white; ctx.fillRect(346, 199, 28, 62); ctx.fillStyle = colors.moss; ctx.fillRect(353, 206, 14, 48); ctx.fillStyle = colors.coral; ctx.fillRect(s.left - 14, 212, 28, 36); ctx.fillStyle = colors.blue; ctx.fillRect(s.right - 14, 212, 28, 36); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(s.left - 8, 218, 7, 7); ctx.fillRect(s.right + 1, 218, 7, 7);
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.3); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1; ctx.restore();
      api.text(`${api.getScore()} FUSES`, 22, 31, 13, "#d8e3de"); api.text(`${Math.ceil(s.time)} SEC`, 698, 31, 12, colors.blue, "right"); api.text(`STREAK ${s.streak}`, 360, 334, 13, s.streak ? colors.moss : "#81918a", "center");
      if (s.feedbackFor > 0) api.text(s.feedback, 360, 154, 15, s.feedback.includes("+") ? colors.white : colors.coral, "center");
    }
    return {
      start() { s = { left: 75, right: 645, speed: 150, time: 30, streak: 0, inputLock: 0, feedback: "", feedbackFor: 0, shake: 0, bits: [] }; reset(); },
      frame(dt) { s.time -= dt; s.inputLock = Math.max(0, s.inputLock - dt); s.shake = Math.max(0, s.shake - dt * 7); s.feedbackFor = Math.max(0, s.feedbackFor - dt); s.left += s.speed * dt; s.right -= s.speed * dt; if (s.left > s.right + 34) { s.streak = 0; s.feedback = "TOO LATE"; s.feedbackFor = .32; reset(); api.beep(110, .016); } s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }); s.bits = s.bits.filter((p) => p.life > 0); draw(); if (s.time <= 0) api.finish("Fuse cooled"); },
      pointer() { tap(); }, key(event) { if (event.code === "Space") { event.preventDefault(); tap(); } },
    };
  },
});
