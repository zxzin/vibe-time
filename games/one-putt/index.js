window.VIBE_GAMES.push({
  id: "putt", name: "One Putt", description: "Tap when the aim crosses the hole.", shortControl: "Click / Space", kicker: "Line it up",
  instruction: "Sink powered holes for extra shots", panel: "Stop the aim on the hole. Blue +1 flags refund a shot.", hint: "Click / Space", glyph: "●", accent: "#168c61",
  artClass: "putt-art", cardArt: '<i class="putt-lane"></i><i class="putt-hole"></i><i class="putt-ball"></i>',
  create(api) {
    let s;
    function newHole() { s.holeIndex += 1; s.holeX = 120 + Math.random() * 480; s.aimX = 72; s.dir = 1; s.phase = "aim"; s.resultFor = 0; s.roll = 0; s.callout = ""; s.powerHole = s.holeIndex === 1 || Math.random() < .3; }
    function putt() { if (s.phase !== "aim") return; const miss = Math.abs(s.aimX - s.holeX); s.ballTarget = s.aimX; s.phase = "roll"; s.roll = 0; s.hit = miss < 31; s.perfect = miss < 9; api.beep(300, .035); }
    function burst(x, color) { for (let i = 0; i < 16; i++) s.bits.push({ x, y: 128, vx: (Math.random() - .5) * 180, vy: (Math.random() - .5) * 150, life: .45, color, size: 3 + i % 4 }); }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f"); ctx.fillStyle = "#174c36"; ctx.fillRect(50, 76, 620, 306);
      ctx.fillStyle = "rgba(255,255,255,.035)"; for (let y = 86; y < 380; y += 28) ctx.fillRect(60, y, 600, 2);
      ctx.fillStyle = colors.ink; ctx.fillRect(s.holeX - 22, 111, 44, 18); ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(s.holeX - 14, 112, 28, 12); ctx.fillStyle = colors.white; ctx.fillRect(s.holeX + 15, 74, 4, 43); ctx.fillStyle = colors.coral; ctx.fillRect(s.holeX + 19, 77, 28, 17);
      if (s.powerHole) { ctx.strokeStyle = colors.blue; ctx.lineWidth = 4; ctx.strokeRect(s.holeX - 29, 103, 58, 34); ctx.fillStyle = colors.blue; ctx.fillRect(s.holeX - 16, 145, 32, 20); api.text("+1", s.holeX, 160, 11, colors.white, "center"); }
      if (s.phase === "aim") { ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.fillRect(s.aimX - 2, 104, 4, 239); ctx.fillStyle = colors.blue; ctx.fillRect(s.aimX - 7, 96, 14, 20); }
      const moving = s.phase === "roll" || s.phase === "result"; const ballX = moving ? 360 + (s.ballTarget - 360) * Math.min(1, s.roll) : 360; const ballY = 342 - 214 * Math.min(1, s.roll);
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(ballX - 6, ballY - 6, 20, 20); ctx.fillStyle = colors.white; ctx.fillRect(ballX - 10, ballY - 10, 20, 20); ctx.fillStyle = colors.blue; ctx.fillRect(ballX - 5, ballY - 5, 5, 5);
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.3); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1;
      api.text(`${api.getScore()} PUTTS`, 22, 31, 13, "#d8e3de"); api.text(`${s.balls} SHOTS`, 698, 31, 12, colors.moss, "right"); api.text(`STREAK ${s.streak}`, 360, 31, 12, s.streak ? colors.white : "#81918a", "center"); if (s.phase === "result") api.text(s.callout, 360, 392, 17, s.hit ? colors.white : colors.coral, "center");
    }
    return {
      start() { s = { holeX: 300, aimX: 72, dir: 1, speed: 245, phase: "aim", ballTarget: 360, roll: 0, resultFor: 0, hit: false, perfect: false, powerHole: false, holeIndex: 0, balls: 7, streak: 0, perfectStreak: 0, callout: "", bits: [] }; newHole(); },
      frame(dt) {
        s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }); s.bits = s.bits.filter((p) => p.life > 0);
        if (s.phase === "aim") { s.aimX += s.dir * (s.speed + api.getScore() * 7) * dt; if (s.aimX > 648) { s.aimX = 648; s.dir = -1; } if (s.aimX < 72) { s.aimX = 72; s.dir = 1; } }
        else if (s.phase === "roll") { s.roll += dt * 2.8; if (s.roll >= 1) { s.roll = 1; s.phase = "result"; s.resultFor = .9; s.balls--; if (s.hit) { s.streak++; if (s.perfect) s.perfectStreak++; else s.perfectStreak = 0; const chainBonus = s.perfect ? Math.min(3, s.perfectStreak - 1) : (s.streak % 3 === 0 ? 1 : 0); const powerBonus = s.powerHole ? 3 : 0; const points = (s.perfect ? 3 : 1) + chainBonus + powerBonus; if (s.powerHole) s.balls++; api.addScore(points); s.callout = s.powerHole ? `EXTRA SHOT +${points}` : s.perfect ? (s.perfectStreak > 1 ? `ACE CHAIN ×${s.perfectStreak} +${points}` : "PERFECT +3") : (chainBonus ? `SUNK STREAK +${points}` : "SUNK +1"); burst(s.holeX, s.powerHole ? api.colors.blue : s.perfect ? api.colors.white : api.colors.moss); api.impact({ x: s.holeX, y: 122, color: s.powerHole ? api.colors.blue : s.perfect ? api.colors.white : api.colors.moss, strength: s.powerHole || s.perfect ? 1.8 : 1.05, freeze: s.powerHole || s.perfect ? .026 : .012 }); api.beep(s.powerHole ? 1020 : s.perfect ? 900 : 700, .07); } else { s.streak = 0; s.perfectStreak = 0; s.callout = "MISSED"; api.beep(140, .06); } } }
        else { s.resultFor -= dt; if (s.resultFor <= 0) { if (s.balls <= 0) { draw(); api.finish("Round complete"); return; } newHole(); } }
        draw();
      },
      pointer() { putt(); }, key(event) { if (event.code === "Space") { event.preventDefault(); putt(); } },
    };
  },
});
