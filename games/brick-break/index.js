window.VIBE_GAMES.push({
  id: "bricks",
  name: "Brick Break",
  description: "Slide, bounce, clear the wall.",
  shortControl: "Move / Arrows",
  kicker: "Keep it up",
  instruction: "Break bricks and catch power drops",
  panel: "Keep the ball alive. Catch WIDE, SLOW, and FIRE drops.",
  hint: "Move / Arrow keys",
  glyph: "▰",
  accent: "#ee6258",
  artClass: "brick-art",
  cardArt: '<i class="brick-wall"></i><i class="brick-ball"></i><i class="brick-paddle"></i>',
  laneControls: true,
  create(api) {
    let s;

    function makeWall() {
      s.bricks = [];
      for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) {
        s.bricks.push({ x: 62 + col * 87, y: 82 + row * 34, w: 73, h: 22, alive: true, color: [api.colors.coral, api.colors.blue, api.colors.moss, api.colors.white][row] });
      }
    }

    function burst(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) s.bits.push({ x, y, vx: (Math.random() - .5) * 210, vy: (Math.random() - .5) * 170, life: .35 + Math.random() * .18, color, size: 3 + i % 4 });
    }

    function spawnDrop(brick) {
      s.dropMeter += 1;
      if (s.dropMeter < 5 && Math.random() >= .18) return;
      s.dropMeter = 0;
      const types = ["W", "S", "F"];
      const type = types[Math.floor(Math.random() * types.length)];
      s.drops.push({ x: brick.x + brick.w / 2, y: brick.y + brick.h / 2, vy: 145, type, spin: 0 });
    }

    function collectDrop(drop) {
      if (drop.type === "W") s.wideFor = 10;
      if (drop.type === "S") s.slowFor = 8;
      if (drop.type === "F") s.fireFor = 7;
      const label = drop.type === "W" ? "WIDE 10 SEC" : drop.type === "S" ? "SLOW 8 SEC" : "FIRE 7 SEC";
      s.callout = { text: label, color: drop.type === "F" ? api.colors.coral : drop.type === "S" ? api.colors.blue : api.colors.moss, life: 1.2 };
      api.addScore(2);
      api.impact({ x: drop.x, y: 390, color: s.callout.color, strength: 1.6, freeze: .024 });
      api.beep(drop.type === "F" ? 980 : drop.type === "S" ? 820 : 900, .06);
      burst(drop.x, 388, s.callout.color, 18);
    }

    function fail() {
      if (s.dead) return;
      s.dead = true; s.finishIn = .55; s.shake = 1;
      burst(s.ball.x, s.ball.y, api.colors.coral, 20);
      api.beep(115, .1);
    }

    function draw() {
      const { ctx, colors } = api;
      api.clear("#10271f");
      ctx.fillStyle = "rgba(255,255,255,.025)";
      for (let x = 28; x < 720; x += 28) for (let y = 58; y < 420; y += 28) ctx.fillRect(x, y, 2, 2);
      ctx.save();
      if (s.shake > 0) ctx.translate((Math.random() - .5) * 8 * s.shake, (Math.random() - .5) * 5 * s.shake);
      s.bricks.forEach((b) => { if (!b.alive) return; ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(b.x + 3, b.y + 4, b.w, b.h); ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.fillStyle = "rgba(255,255,255,.24)"; ctx.fillRect(b.x + 5, b.y + 4, b.w - 10, 3); });
      s.drops.forEach((drop) => { const color = drop.type === "W" ? colors.moss : drop.type === "S" ? colors.blue : colors.coral; ctx.save(); ctx.translate(drop.x, drop.y); ctx.rotate(drop.spin); ctx.fillStyle = "rgba(0,0,0,.26)"; ctx.fillRect(-13 + 4, -13 + 4, 26, 26); ctx.fillStyle = color; ctx.fillRect(-13, -13, 26, 26); ctx.fillStyle = colors.white; ctx.fillRect(-7, -7, 14, 14); ctx.fillStyle = color; ctx.font = "bold 12px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(drop.type, 0, 1); ctx.restore(); });
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.3); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); });
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(s.paddle.x + 5, 397, s.paddle.w, 14);
      ctx.fillStyle = colors.white; ctx.fillRect(s.paddle.x, 391, s.paddle.w, 14);
      ctx.fillStyle = colors.blue; ctx.fillRect(s.paddle.x + 7, 391, 22, 14);
      ctx.fillStyle = colors.coral; ctx.fillRect(s.ball.x - 7, s.ball.y - 7, 14, 14);
      ctx.fillStyle = colors.white; ctx.fillRect(s.ball.x - 4, s.ball.y - 4, 5, 5);
      ctx.restore();
      api.text(`${api.getScore()} BRICKS`, 22, 31, 13, "#d8e3de");
      api.text(`WALL ${s.level}`, 698, 31, 12, colors.coral, "right");
      if (s.combo >= 2) api.text(`CHAIN ×${s.combo}`, 360, 31, 12, s.combo >= 6 ? colors.moss : colors.white, "center");
      else if (s.fireFor > 0 || s.slowFor > 0 || s.wideFor > 0) { const active = s.fireFor > 0 ? `FIRE ${Math.ceil(s.fireFor)}` : s.slowFor > 0 ? `SLOW ${Math.ceil(s.slowFor)}` : `WIDE ${Math.ceil(s.wideFor)}`; api.text(active, 360, 31, 12, s.fireFor > 0 ? colors.coral : s.slowFor > 0 ? colors.blue : colors.moss, "center"); }
      if (s.callout.life > 0) {
        ctx.globalAlpha = Math.min(1, s.callout.life * 4);
        api.text(s.callout.text, 360, 260, 16, s.callout.color, "center");
        ctx.globalAlpha = 1;
      }
    }

    return {
      start() {
        s = { paddle: { x: 300, w: 120 }, ball: { x: 360, y: 352, vx: 190, vy: -235 }, bricks: [], drops: [], bits: [], dead: false, finishIn: 0, shake: 0, level: 1, combo: 0, dropMeter: 4, wideFor: 0, slowFor: 0, fireFor: 0, callout: { text: "", color: api.colors.white, life: 0 } };
        makeWall();
      },
      frame(dt) {
        s.shake = Math.max(0, s.shake - dt * 6);
        s.callout.life = Math.max(0, s.callout.life - dt * 1.7);
        s.wideFor = Math.max(0, s.wideFor - dt); s.slowFor = Math.max(0, s.slowFor - dt); s.fireFor = Math.max(0, s.fireFor - dt);
        s.paddle.w = s.wideFor > 0 ? 180 : 120;
        s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 230 * dt; });
        s.bits = s.bits.filter((p) => p.life > 0);
        s.drops.forEach((drop) => { drop.y += drop.vy * dt; drop.spin += dt * 1.8; });
        s.drops = s.drops.filter((drop) => { if (drop.y + 13 >= 386 && drop.y < 414 && drop.x > s.paddle.x && drop.x < s.paddle.x + s.paddle.w) { collectDrop(drop); return false; } return drop.y < 430; });
        if (s.dead) { s.finishIn -= dt; draw(); if (s.finishIn <= 0) api.finish("Ball dropped"); return; }
        s.paddle.x = Math.max(16, Math.min(704 - s.paddle.w, s.paddle.x));
        const b = s.ball; const ballScale = s.slowFor > 0 ? .7 : 1; b.x += b.vx * dt * ballScale; b.y += b.vy * dt * ballScale;
        if (b.x < 10) { b.x = 10; b.vx = Math.abs(b.vx); api.beep(260, .012); }
        if (b.x > 710) { b.x = 710; b.vx = -Math.abs(b.vx); api.beep(260, .012); }
        if (b.y < 58) { b.y = 58; b.vy = Math.abs(b.vy); }
        if (b.vy > 0 && b.y > 379 && b.y < 407 && b.x > s.paddle.x - 5 && b.x < s.paddle.x + s.paddle.w + 5) {
          b.y = 379; b.vy = -Math.abs(b.vy); b.vx += ((b.x - (s.paddle.x + s.paddle.w / 2)) / (s.paddle.w / 2)) * 80; b.vx = Math.max(-350, Math.min(350, b.vx)); s.combo = 0; api.beep(430, .018);
        }
        if (b.y > 430) fail();
        for (const brick of s.bricks) {
          if (!brick.alive || b.x + 7 < brick.x || b.x - 7 > brick.x + brick.w || b.y + 7 < brick.y || b.y - 7 > brick.y + brick.h) continue;
          brick.alive = false;
          if (s.fireFor <= 0) b.vy *= -1;
          s.combo += 1;
          const points = 1 + Math.floor(s.combo / 4);
          api.addScore(points);
          spawnDrop(brick);
          burst(b.x, b.y, brick.color, s.combo >= 6 ? 14 : 8);
          api.impact({ x: b.x, y: b.y, color: brick.color, strength: s.combo >= 6 ? 1.15 : .55, freeze: s.combo >= 6 ? .018 : .006 });
          if (s.fireFor > 0) s.callout = { text: "FIRE THROUGH", color: api.colors.coral, life: .7 };
          else if (s.combo === 6 || s.combo === 10) s.callout = { text: s.combo === 10 ? "BRICK STORM" : "POWER CHAIN", color: api.colors.moss, life: 1 };
          api.beep(520 + api.getScore() % 6 * 35, s.combo >= 6 ? .026 : .015);
          break;
        }
        if (s.bricks.every((brick) => !brick.alive)) { s.level++; makeWall(); b.x = 360; b.y = 350; s.combo = 0; s.callout = { text: `WALL ${s.level}`, color: api.colors.white, life: 1 }; const boost = Math.min(1.55, 1 + s.level * .07); b.vx = (Math.random() > .5 ? 1 : -1) * 190 * boost; b.vy = -235 * boost; api.impact({ x: 360, y: 190, color: api.colors.coral, strength: 1.8, freeze: .032 }); api.beep(760, .06); }
        draw();
      },
      pointer(event) { if (event && Number.isFinite(event.x)) s.paddle.x = event.x - s.paddle.w / 2; },
      pointerMove(event) { if (event && Number.isFinite(event.x)) s.paddle.x = event.x - s.paddle.w / 2; },
      move(direction) { s.paddle.x += direction * 72; },
      key(event) { if (event.code === "ArrowLeft") { event.preventDefault(); s.paddle.x -= 72; } if (event.code === "ArrowRight") { event.preventDefault(); s.paddle.x += 72; } },
    };
  },
});
