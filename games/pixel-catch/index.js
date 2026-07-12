window.VIBE_GAMES.push({
  id: "catch",
  name: "Pixel Catch",
  description: "Slide the tray under falling pixels.",
  shortControl: "Move / Arrows",
  kicker: "Catch them all",
  instruction: "Catch every falling pixel",
  panel: "Move the tray. Keep your streak.",
  hint: "Move / Arrow keys",
  glyph: "▾",
  accent: "#168c61",
  artClass: "catch-art",
  cardArt: '<i class="catch-pixel p1"></i><i class="catch-pixel p2"></i><i class="catch-pixel p3"></i><i class="catch-tray"></i>',
  laneControls: true,
  create(api) {
    let s;
    const palette = ["coral", "blue", "moss", "white"];
    function spawn() { const key = palette[Math.floor(Math.random() * palette.length)]; s.drops.push({ x: 42 + Math.random() * 636, y: 55, vy: 155 + Math.random() * 80 + (30 - s.time) * 2.2, size: key === "white" ? 14 : 18, key }); }
    function burst(x, y, color) { for (let i = 0; i < 8; i++) s.bits.push({ x, y, vx: (Math.random() - .5) * 160, vy: -40 - Math.random() * 100, life: .35, color, size: 3 + i % 3 }); }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f");
      ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = 1; for (let x = 60; x < 720; x += 60) { ctx.beginPath(); ctx.moveTo(x, 55); ctx.lineTo(x, 405); ctx.stroke(); }
      s.drops.forEach((d) => { ctx.fillStyle = "rgba(0,0,0,.24)"; ctx.fillRect(d.x - d.size / 2 + 4, d.y - d.size / 2 + 4, d.size, d.size); ctx.fillStyle = colors[d.key]; ctx.fillRect(d.x - d.size / 2, d.y - d.size / 2, d.size, d.size); });
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.7); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(s.trayX + 5, 395, s.trayW, 19); ctx.fillStyle = colors.white; ctx.fillRect(s.trayX, 387, s.trayW, 20); ctx.fillStyle = colors.moss; ctx.fillRect(s.trayX + 8, 387, s.trayW - 16, 7);
      api.text(`${api.getScore()} PTS`, 22, 31, 13, "#d8e3de"); api.text(`${Math.ceil(s.time)} SEC`, 698, 31, 12, colors.moss, "right"); api.text(`STREAK ${s.streak}`, 360, 440, 12, s.streak ? colors.white : "#81918a", "center");
    }
    return {
      start() { s = { trayX: 290, trayW: 140, drops: [], bits: [], spawnIn: .25, time: 30, streak: 0 }; },
      frame(dt) {
        s.time -= dt; s.trayX = Math.max(8, Math.min(712 - s.trayW, s.trayX));
        s.spawnIn -= dt; if (s.spawnIn <= 0) { spawn(); s.spawnIn = Math.max(.31, .68 - (30 - s.time) * .008); }
        s.drops.forEach((d) => d.y += d.vy * dt);
        s.drops = s.drops.filter((d) => { if (d.y + d.size / 2 >= 387 && d.y < 415 && d.x > s.trayX && d.x < s.trayX + s.trayW) { s.streak++; const combo = Math.min(3, 1 + Math.floor(s.streak / 8)); const pts = combo + (d.key === "white" ? 2 : 0); api.addScore(pts); burst(d.x, 387, api.colors[d.key]); api.beep(430 + Math.min(280, s.streak * 10), .016); return false; } if (d.y > 430) { s.streak = 0; api.beep(125, .018); return false; } return true; });
        s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 280 * dt; }); s.bits = s.bits.filter((p) => p.life > 0); draw(); if (s.time <= 0) api.finish("Basket closed");
      },
      pointer(event) { if (event && Number.isFinite(event.x)) s.trayX = event.x - s.trayW / 2; },
      pointerMove(event) { if (event && Number.isFinite(event.x)) s.trayX = event.x - s.trayW / 2; },
      move(direction) { s.trayX += direction * 86; },
      key(event) { if (event.code === "ArrowLeft") { event.preventDefault(); s.trayX -= 86; } if (event.code === "ArrowRight") { event.preventDefault(); s.trayX += 86; } },
    };
  },
});
