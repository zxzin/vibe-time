window.VIBE_GAMES.push({
  id: "catch",
  name: "Pixel Catch",
  description: "Catch pixels. Dodge the glitch.",
  shortControl: "Move / Arrows",
  kicker: "Catch them all",
  instruction: "Catch pixels and magnet drops, dodge glitches",
  panel: "Catch colors. Green M drops pull pixels toward the tray.",
  hint: "Move / Arrow keys",
  glyph: "▾",
  accent: "#168c61",
  artClass: "catch-art",
  cardArt: '<i class="catch-pixel p1"></i><i class="catch-pixel p2"></i><i class="catch-pixel p3"></i><i class="catch-tray"></i>',
  laneControls: true,
  create(api) {
    let s;
    const palette = ["coral", "blue", "moss", "white"];
    function spawn() { const roll = Math.random(); const key = s.spawnCount++ === 0 ? "power" : roll < .1 ? "glitch" : roll < .18 ? "power" : palette[Math.floor(Math.random() * palette.length)]; s.drops.push({ x: 42 + Math.random() * 636, y: 55, vy: 155 + Math.random() * 80 + (30 - s.time) * 2.2 + (key === "glitch" ? 35 : 0), size: key === "white" ? 14 : key === "glitch" ? 24 : key === "power" ? 22 : 18, key, rotation: 0 }); }
    function burst(x, y, color) { for (let i = 0; i < 8; i++) s.bits.push({ x, y, vx: (Math.random() - .5) * 160, vy: -40 - Math.random() * 100, life: .35, color, size: 3 + i % 3 }); }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f");
      ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = 1; for (let x = 60; x < 720; x += 60) { ctx.beginPath(); ctx.moveTo(x, 55); ctx.lineTo(x, 405); ctx.stroke(); }
      ctx.save(); if (s.shake) ctx.translate((Math.random() - .5) * 8 * s.shake, 0);
      s.drops.forEach((d) => { ctx.fillStyle = "rgba(0,0,0,.24)"; ctx.fillRect(d.x - d.size / 2 + 4, d.y - d.size / 2 + 4, d.size, d.size); ctx.fillStyle = d.key === "glitch" ? colors.ink : d.key === "power" ? colors.moss : colors[d.key]; ctx.fillRect(d.x - d.size / 2, d.y - d.size / 2, d.size, d.size); if (d.key === "glitch") { ctx.fillStyle = colors.coral; ctx.fillRect(d.x - 8, d.y - 3, 16, 6); ctx.fillRect(d.x - 3, d.y - 8, 6, 16); } if (d.key === "power") { ctx.fillStyle = colors.white; ctx.fillRect(d.x - 7, d.y - 7, 14, 14); ctx.fillStyle = colors.moss; ctx.font = "bold 11px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("M", d.x, d.y + 1); } });
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.7); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1;
      if (s.magnetFor > 0) { ctx.globalAlpha = .2 + Math.sin(s.magnetFor * 8) * .06; ctx.fillStyle = colors.moss; ctx.fillRect(s.trayX - 24, 376, s.trayW + 48, 34); ctx.globalAlpha = 1; }
      ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(s.trayX + 5, 395, s.trayW, 19); ctx.fillStyle = colors.white; ctx.fillRect(s.trayX, 387, s.trayW, 20); ctx.fillStyle = colors.moss; ctx.fillRect(s.trayX + 8, 387, s.trayW - 16, 7);
      ctx.restore();
      api.text(`${api.getScore()} PTS`, 22, 31, 13, "#d8e3de"); api.text(`${Math.ceil(s.time)} SEC`, 698, 31, 12, colors.moss, "right"); api.text(s.magnetFor > 0 ? `MAGNET ${s.magnetFor.toFixed(1)}` : `STREAK ${s.streak}`, 360, 365, 12, s.magnetFor > 0 ? colors.moss : s.streak ? colors.white : "#81918a", "center");
      if (s.feedbackFor > 0) api.text(s.feedback, 360, 108, 15, s.feedback.includes("GLITCH") ? colors.coral : colors.moss, "center");
    }
    return {
      start() { s = { trayX: 290, trayW: 140, drops: [], bits: [], spawnIn: .25, spawnCount: 0, time: 30, streak: 0, magnetFor: 0, shake: 0, feedback: "", feedbackFor: 0 }; },
      frame(dt) {
        s.time -= dt; s.magnetFor = Math.max(0, s.magnetFor - dt); s.shake = Math.max(0, s.shake - dt * 7); s.feedbackFor = Math.max(0, s.feedbackFor - dt); s.trayX = Math.max(8, Math.min(712 - s.trayW, s.trayX));
        s.spawnIn -= dt; if (s.spawnIn <= 0) { spawn(); s.spawnIn = Math.max(.31, .68 - (30 - s.time) * .008); }
        s.drops.forEach((d) => { d.y += d.vy * dt; if (s.magnetFor > 0 && d.key !== "glitch" && d.key !== "power" && d.y > 140) d.x += (s.trayX + s.trayW / 2 - d.x) * Math.min(1, dt * 1.8); });
        s.drops = s.drops.filter((d) => {
          const caught = d.y + d.size / 2 >= 387 && d.y < 415 && d.x > s.trayX && d.x < s.trayX + s.trayW;
          if (caught) {
            if (d.key === "power") { s.magnetFor = 5; api.addScore(3); s.feedback = "MAGNET 5 SEC +3"; s.feedbackFor = .65; burst(d.x, 387, api.colors.moss); api.impact({ x: d.x, y: 387, color: api.colors.moss, strength: 1.55, freeze: .024 }); api.beep(940, .06); return false; }
            if (d.key === "glitch") {
              s.streak = 0;
              s.shake = 1;
              s.feedback = "GLITCH -2";
              s.feedbackFor = .55;
              api.setScore(Math.max(0, api.getScore() - 2));
              api.impact({ x: d.x, y: 387, color: api.colors.coral, strength: 1.35, freeze: .018 });
              api.beep(120, .07);
              return false;
            }
            s.streak++;
            const combo = Math.min(3, 1 + Math.floor(s.streak / 8));
            const pts = combo + (d.key === "white" ? 2 : 0);
            api.addScore(pts);
            burst(d.x, 387, api.colors[d.key]);
            if (d.key === "white" || s.streak % 8 === 0) api.impact({ x: d.x, y: 387, color: api.colors[d.key], strength: d.key === "white" ? 1.25 : 1.05, freeze: .014 });
            api.beep(430 + Math.min(280, s.streak * 10), .016);
            return false;
          }
          if (d.y > 430) {
            if (d.key === "glitch") { api.addScore(1); s.feedback = "GLITCH DODGED +1"; s.feedbackFor = .4; api.beep(640, .018); }
            else { s.streak = 0; api.beep(125, .018); }
            return false;
          }
          return true;
        });
        s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 280 * dt; }); s.bits = s.bits.filter((p) => p.life > 0); draw(); if (s.time <= 0) api.finish("Basket closed");
      },
      pointer(event) { if (event && Number.isFinite(event.x)) s.trayX = event.x - s.trayW / 2; },
      pointerMove(event) { if (event && Number.isFinite(event.x)) s.trayX = event.x - s.trayW / 2; },
      move(direction) { s.trayX += direction * 86; },
      key(event) { if (event.code === "ArrowLeft") { event.preventDefault(); s.trayX -= 86; } if (event.code === "ArrowRight") { event.preventDefault(); s.trayX += 86; } },
    };
  },
});
