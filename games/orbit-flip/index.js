window.VIBE_GAMES.push({
  id: "orbit",
  name: "Orbit Flip",
  description: "Reverse orbit. Grab green. Dodge red.",
  shortControl: "Click / Space",
  kicker: "Flip direction",
  instruction: "Catch green, avoid red",
  panel: "Click to reverse your orbit.",
  hint: "Click / Space",
  glyph: "◎",
  accent: "#168c61",
  artClass: "orbit-art",
  cardArt: '<i class="orbit-ring"></i><i class="orbit-core"></i><i class="orbit-dot"></i><i class="orbit-bad"></i>',
  create(api) {
    let s;
    const cx = 360, cy = 236, radius = 132;
    function distanceAngle(a, b) { return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); }
    function placeTargets() {
      do { s.good = Math.random() * Math.PI * 2; } while (distanceAngle(s.good, s.angle) < .6);
      do { s.bad = Math.random() * Math.PI * 2; } while (distanceAngle(s.good, s.bad) < .9 || distanceAngle(s.bad, s.angle) < .55);
    }
    function flip() { if (s.dead) return; s.dir *= -1; s.flash = .18; api.beep(330, .02); }
    function burst(angle, color, count) { const x = cx + Math.cos(angle) * radius, y = cy + Math.sin(angle) * radius; for (let i = 0; i < count; i++) s.bits.push({ x, y, vx: (Math.random() - .5) * 190, vy: (Math.random() - .5) * 190, life: .42, color, size: 3 + i % 4 }); }
    function die() { if (s.dead) return; s.dead = true; s.finishIn = .58; s.shake = 1; burst(s.angle, api.colors.coral, 22); api.beep(120, .1); }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f");
      ctx.save(); if (s.shake) ctx.translate((Math.random() - .5) * 8 * s.shake, (Math.random() - .5) * 6 * s.shake);
      ctx.strokeStyle = "rgba(255,255,255,.15)"; ctx.lineWidth = 4; ctx.setLineDash([8, 9]); ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = colors.ink; ctx.fillRect(cx - 31, cy - 31, 62, 62); ctx.fillStyle = colors.white; ctx.fillRect(cx - 22, cy - 22, 44, 44); ctx.fillStyle = colors.blue; ctx.fillRect(cx - 8, cy - 8, 16, 16);
      const target = (angle, color, size) => { const x = cx + Math.cos(angle) * radius, y = cy + Math.sin(angle) * radius; ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(x - size / 2 + 4, y - size / 2 + 4, size, size); ctx.fillStyle = color; ctx.fillRect(x - size / 2, y - size / 2, size, size); };
      target(s.good, colors.moss, 25); target(s.bad, colors.coral, 28);
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.3); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1;
      const px = cx + Math.cos(s.angle) * radius, py = cy + Math.sin(s.angle) * radius;
      ctx.fillStyle = colors.white; ctx.fillRect(px - 13, py - 13, 26, 26); ctx.fillStyle = s.flash > 0 ? colors.blue : colors.ink; ctx.fillRect(px - 6, py - 6, 12, 12);
      ctx.restore(); api.text(`${api.getScore()} ORBS`, 22, 31, 13, "#d8e3de"); api.text(s.dir > 0 ? "CLOCKWISE" : "REVERSE", 698, 31, 12, colors.moss, "right");
    }
    return {
      start() { s = { angle: -Math.PI / 2, dir: 1, good: 0, bad: 0, speed: 1.65, bits: [], flash: 0, dead: false, finishIn: 0, shake: 0 }; placeTargets(); },
      frame(dt) {
        s.flash -= dt; s.shake = Math.max(0, s.shake - dt * 6); s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }); s.bits = s.bits.filter((p) => p.life > 0);
        if (s.dead) { s.finishIn -= dt; draw(); if (s.finishIn <= 0) api.finish("Red orbit"); return; }
        s.angle += s.dir * s.speed * dt;
        if (distanceAngle(s.angle, s.bad) < .105) die();
        else if (distanceAngle(s.angle, s.good) < .105) { api.addScore(1); burst(s.good, api.colors.moss, 13); api.beep(620, .025); s.speed = Math.min(3.15, s.speed + .08); placeTargets(); }
        draw();
      },
      pointer() { flip(); }, key(event) { if (event.code === "Space") { event.preventDefault(); flip(); } },
    };
  },
});
