window.VIBE_GAMES.push({
  id: "pulse",
  name: "Pulse Lock",
  description: "Tap when the pulse hits the zone.",
  shortControl: "Click / Space",
  kicker: "Perfect timing",
  instruction: "Lock green zones and blue charge cells",
  panel: "Tap green. Rare blue cells add time and slow the pulse.",
  hint: "Click / Space",
  glyph: "┃",
  accent: "#4f87c7",
  artClass: "pulse-art",
  cardArt: '<i class="pulse-track"></i><i class="pulse-zone"></i><i class="pulse-needle"></i>',
  create(api) {
    let s;
    function resetZone() {
      s.zoneW = Math.max(42, 102 - s.streak * 4); s.zoneX = 72 + Math.random() * (576 - s.zoneW); s.chargeX = null;
      if (s.forceCharge || Math.random() < .28) { for (let tries = 0; tries < 10; tries++) { const candidate = 88 + Math.random() * 544; if (candidate < s.zoneX - 34 || candidate > s.zoneX + s.zoneW + 34) { s.chargeX = candidate; break; } } s.forceCharge = false; }
    }
    function tap() {
      if (s.time <= 0 || s.inputLock > 0) return;
      s.inputLock = .12;
      if (s.chargeX !== null && Math.abs(s.x - s.chargeX) <= 17) {
        s.time = Math.min(34, s.time + 2.5); s.slowFor = 3.5; api.addScore(3); s.feedback = "CHARGE +3 / TIME +2"; s.feedbackFor = .65; api.impact({ x: s.x, y: 232, color: api.colors.blue, strength: 1.55, freeze: .024 }); api.beep(940, .06); resetZone(); return;
      }
      const hit = s.x >= s.zoneX && s.x <= s.zoneX + s.zoneW;
      if (hit) {
        const center = s.zoneX + s.zoneW / 2;
        const perfect = Math.abs(s.x - center) < s.zoneW * .16;
        s.streak++;
        s.perfectStreak = perfect ? s.perfectStreak + 1 : 0;
        const overload = perfect && s.perfectStreak > 0 && s.perfectStreak % 4 === 0;
        const points = perfect ? 3 + (overload ? 4 : 0) : 1;
        api.addScore(points);
        s.flash = perfect ? 2 : 1;
        s.feedback = overload ? `OVERDRIVE +${points}` : perfect ? `PERFECT +${points}` : "LOCK +1";
        s.feedbackFor = overload ? .68 : .42;
        api.impact({ x: s.x, y: 232, color: perfect ? api.colors.moss : api.colors.blue, strength: overload ? 1.9 : perfect ? 1.2 : .6, freeze: overload ? .032 : perfect ? .018 : .006 });
        api.beep(overload ? 980 : perfect ? 820 : 610, overload ? .07 : .035);
        resetZone();
      }
      else { s.streak = 0; s.perfectStreak = 0; s.flash = -1; s.feedback = "MISS"; s.feedbackFor = .36; s.shake = 1; api.beep(150, .055); resetZone(); }
    }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f");
      ctx.save(); if (s.shake) ctx.translate((Math.random() - .5) * 7 * s.shake, 0);
      ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fillRect(55, 186, 610, 92); ctx.fillStyle = colors.ink; ctx.fillRect(70, 218, 580, 28);
      ctx.fillStyle = colors.moss; ctx.fillRect(s.zoneX, 205, s.zoneW, 54); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(s.zoneX + 5, 210, s.zoneW - 10, 5);
      if (s.chargeX !== null) { ctx.fillStyle = colors.blue; ctx.fillRect(s.chargeX - 14, 201, 28, 62); ctx.fillStyle = colors.white; ctx.fillRect(s.chargeX - 3, 216, 6, 32); ctx.fillRect(s.chargeX - 9, 229, 18, 6); }
      ctx.fillStyle = s.flash < 0 ? colors.coral : colors.white; ctx.fillRect(s.x - 7, 188, 14, 88); ctx.fillStyle = colors.blue; ctx.fillRect(s.x - 3, 199, 6, 66);
      if (s.flash > 0) { ctx.globalAlpha = Math.min(1, s.flashTime * 5); ctx.fillStyle = s.flash === 2 ? colors.white : colors.blue; ctx.fillRect(s.x - 17, 170, 34, 9); ctx.fillRect(s.x - 17, 285, 34, 9); ctx.globalAlpha = 1; }
      ctx.restore(); api.text(`${api.getScore()} PTS`, 22, 31, 13, "#d8e3de"); api.text(`${Math.ceil(s.time)} SEC`, 698, 31, 12, colors.blue, "right"); api.text(`STREAK ${s.streak}`, 360, 346, 14, s.streak ? colors.moss : "#81918a", "center");
      if (s.perfectStreak >= 2) api.text(`CENTER ×${s.perfectStreak}`, 360, 374, 12, colors.white, "center");
      else if (s.slowFor > 0) api.text(`SLOW ${s.slowFor.toFixed(1)}`, 360, 374, 12, colors.blue, "center");
      if (s.feedbackFor > 0) api.text(s.feedback, 360, 151, 15, s.feedback === "MISS" ? colors.coral : colors.white, "center");
    }
    return {
      start() { s = { x: 72, dir: 1, speed: 260, zoneX: 250, zoneW: 102, chargeX: null, forceCharge: true, slowFor: 0, streak: 0, perfectStreak: 0, time: 30, inputLock: 0, flash: 0, flashTime: 0, feedback: "", feedbackFor: 0, shake: 0 }; resetZone(); },
      frame(dt) { s.time -= dt; s.slowFor = Math.max(0, s.slowFor - dt); s.inputLock = Math.max(0, s.inputLock - dt); s.shake = Math.max(0, s.shake - dt * 7); s.flashTime = Math.max(0, s.flashTime - dt); s.feedbackFor = Math.max(0, s.feedbackFor - dt); if (s.flashTime <= 0) s.flash = 0; s.x += s.dir * (s.speed + Math.min(190, s.streak * 12)) * (s.slowFor > 0 ? .62 : 1) * dt; if (s.x > 650) { s.x = 650; s.dir = -1; } if (s.x < 70) { s.x = 70; s.dir = 1; } draw(); if (s.time <= 0) api.finish("Time up"); },
      pointer() { s.flashTime = .22; tap(); }, key(event) { if (event.code === "Space") { event.preventDefault(); s.flashTime = .22; tap(); } },
    };
  },
});
