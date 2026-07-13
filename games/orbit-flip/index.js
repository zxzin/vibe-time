window.VIBE_GAMES.push({
  id: "orbit",
  name: "Orbit Flip",
  description: "Reverse orbit. Grab green. Dodge red.",
  shortControl: "Click / Space",
  kicker: "Flip direction",
  instruction: "Catch green and shield orbs, avoid red",
  panel: "Reverse your orbit. Blue orbs block one red hit.",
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
      s.boost = null;
      if (!s.shield && (s.forceBoost || Math.random() < .34)) { do { s.boost = Math.random() * Math.PI * 2; } while (distanceAngle(s.boost, s.good) < .6 || distanceAngle(s.boost, s.bad) < .6 || distanceAngle(s.boost, s.angle) < .45); s.forceBoost = false; }
    }
    function flip() { if (s.dead) return; s.dir *= -1; s.flash = .18; s.sinceFlip = 0; api.beep(330, .02); }
    function burst(angle, color, count) { const x = cx + Math.cos(angle) * radius, y = cy + Math.sin(angle) * radius; for (let i = 0; i < count; i++) s.bits.push({ x, y, vx: (Math.random() - .5) * 190, vy: (Math.random() - .5) * 190, life: .42, color, size: 3 + i % 4 }); }
    function die() { if (s.dead) return; s.dead = true; s.finishIn = .58; s.shake = 1; burst(s.angle, api.colors.coral, 22); api.beep(120, .1); }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f");
      ctx.save(); if (s.shake) ctx.translate((Math.random() - .5) * 8 * s.shake, (Math.random() - .5) * 6 * s.shake);
      ctx.strokeStyle = "rgba(255,255,255,.15)"; ctx.lineWidth = 4; ctx.setLineDash([8, 9]); ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = colors.ink; ctx.fillRect(cx - 31, cy - 31, 62, 62); ctx.fillStyle = colors.white; ctx.fillRect(cx - 22, cy - 22, 44, 44); ctx.fillStyle = colors.blue; ctx.fillRect(cx - 8, cy - 8, 16, 16);
      const target = (angle, color, size) => { const x = cx + Math.cos(angle) * radius, y = cy + Math.sin(angle) * radius; ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(x - size / 2 + 4, y - size / 2 + 4, size, size); ctx.fillStyle = color; ctx.fillRect(x - size / 2, y - size / 2, size, size); };
      target(s.good, colors.moss, 25); target(s.bad, colors.coral, 28);
      if (s.boost !== null) { target(s.boost, colors.blue, 22); const bx = cx + Math.cos(s.boost) * radius, by = cy + Math.sin(s.boost) * radius; ctx.fillStyle = colors.white; ctx.fillRect(bx - 3, by - 8, 6, 16); ctx.fillRect(bx - 8, by - 3, 16, 6); }
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.3); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1;
      const px = cx + Math.cos(s.angle) * radius, py = cy + Math.sin(s.angle) * radius;
      ctx.fillStyle = colors.white; ctx.fillRect(px - 13, py - 13, 26, 26); ctx.fillStyle = s.flash > 0 ? colors.blue : colors.ink; ctx.fillRect(px - 6, py - 6, 12, 12);
      if (s.shield) { ctx.strokeStyle = colors.blue; ctx.lineWidth = 4; ctx.strokeRect(px - 20, py - 20, 40, 40); }
      ctx.restore(); api.text(`${api.getScore()} ORBS`, 22, 31, 13, "#d8e3de"); api.text(s.dir > 0 ? "CLOCKWISE" : "REVERSE", 698, 31, 12, colors.moss, "right");
      if (s.streak >= 2) api.text(`FLOW ×${s.streak}`, 360, 31, 12, colors.white, "center");
      else if (s.shield) api.text("SHIELD READY", 360, 31, 12, colors.blue, "center");
      if (s.callout.life > 0) { ctx.globalAlpha = Math.min(1, s.callout.life * 4); api.text(s.callout.text, 360, 84, 15, s.callout.color, "center"); ctx.globalAlpha = 1; }
    }
    return {
      start() { s = { angle: -Math.PI / 2, dir: 1, good: 0, bad: 0, boost: null, shield: 0, forceBoost: true, speed: 1.65, bits: [], flash: 0, dead: false, finishIn: 0, shake: 0, sinceFlip: 10, streak: 0, callout: { text: "", color: api.colors.white, life: 0 } }; placeTargets(); },
      frame(dt) {
        s.flash -= dt; s.sinceFlip += dt; s.callout.life = Math.max(0, s.callout.life - dt * 1.8); s.shake = Math.max(0, s.shake - dt * 6); s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }); s.bits = s.bits.filter((p) => p.life > 0);
        if (s.dead) { s.finishIn -= dt; draw(); if (s.finishIn <= 0) api.finish("Red orbit"); return; }
        s.angle += s.dir * s.speed * dt;
        if (s.boost !== null && distanceAngle(s.angle, s.boost) < .105) {
          const angle = s.boost; s.boost = null; s.shield = 1; api.addScore(2); burst(angle, api.colors.blue, 18); s.callout = { text: "SHIELD ORB +2", color: api.colors.white, life: 1 }; api.impact({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius, color: api.colors.blue, strength: 1.4, freeze: .018 }); api.beep(900, .05);
        }
        if (distanceAngle(s.angle, s.bad) < .105) {
          if (s.shield) { s.shield = 0; s.shake = .65; burst(s.bad, api.colors.blue, 22); s.callout = { text: "SHIELD SAVE", color: api.colors.white, life: 1 }; api.impact({ x: cx + Math.cos(s.bad) * radius, y: cy + Math.sin(s.bad) * radius, color: api.colors.blue, strength: 1.8, freeze: .03 }); api.beep(980, .06); placeTargets(); }
          else die();
        }
        else if (distanceAngle(s.angle, s.good) < .105) {
          const snap = s.sinceFlip < .3;
          s.streak += 1;
          const points = snap ? 3 : 1 + (s.streak % 5 === 0 ? 1 : 0);
          api.addScore(points);
          burst(s.good, api.colors.moss, snap ? 22 : 13);
          api.impact({ x: cx + Math.cos(s.good) * radius, y: cy + Math.sin(s.good) * radius, color: api.colors.moss, strength: snap ? 1.55 : .75, freeze: snap ? .025 : .008 });
          if (snap) s.callout = { text: `SNAP FLIP +${points}`, color: api.colors.white, life: 1 };
          else if (s.streak % 5 === 0) s.callout = { text: `ORBIT FLOW ×${s.streak}`, color: api.colors.moss, life: 1 };
          api.beep(snap ? 820 : 620, snap ? .04 : .025);
          s.speed = Math.min(3.15, s.speed + .08);
          placeTargets();
        }
        draw();
      },
      pointer() { flip(); }, key(event) { if (event.code === "Space") { event.preventDefault(); flip(); } },
    };
  },
});
