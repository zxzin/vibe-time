window.VIBE_GAMES.push({
  id: "hop", name: "Hop Run", description: "Hop the blocks. Keep running.", shortControl: "Click / Space", kicker: "One-button run",
  instruction: "Jump over every block", panel: "Click to hop. Land and repeat.", hint: "Click / Space", glyph: "⌃", accent: "#ee6258",
  artClass: "hop-art", cardArt: '<i class="hop-ground"></i><i class="hop-runner"></i><i class="hop-block"></i>',
  create(api) {
    let s;
    function jump() { if (!s.dead) s.jumpBuffer = .12; }
    function launch() { s.jumpBuffer = 0; s.coyote = 0; s.player.vy = -510; api.beep(390, .025); for (let i = 0; i < 6; i++) s.bits.push({ x: 140, y: 382, vx: -20 - Math.random() * 100, vy: -20 - Math.random() * 80, life: .32, color: i % 2 ? api.colors.white : api.colors.coral, size: 3 + i % 3 }); }
    function spawn() { const tall = Math.random() < .26; s.blocks.push({ x: 770, y: tall ? 321 : 343, w: tall ? 39 : 48 + Math.random() * 24, h: tall ? 66 : 44, counted: false }); }
    function crash() { if (s.dead) return; s.dead = true; s.finishIn = .62; s.shake = 1; api.beep(115, .12); for (let i = 0; i < 20; i++) s.bits.push({ x: 150, y: s.player.y, vx: (Math.random() - .5) * 230, vy: (Math.random() - .5) * 190, life: .5, color: i % 3 ? api.colors.coral : api.colors.white, size: 3 + i % 5 }); }
    function draw() {
      const { ctx, colors } = api; api.clear("#10271f");
      ctx.fillStyle = "rgba(255,255,255,.035)"; for (const d of s.dust) { const x = (d.x - s.time * d.speed + 760) % 760; ctx.fillRect(x, d.y, d.size, d.size); }
      ctx.save(); if (s.shake) ctx.translate((Math.random() - .5) * 8 * s.shake, (Math.random() - .5) * 5 * s.shake);
      ctx.fillStyle = colors.ink; ctx.fillRect(0, 387, 720, 28); ctx.fillStyle = colors.moss; ctx.fillRect(0, 387, 720, 6); for (let x = -(s.time * s.speed) % 44; x < 720; x += 44) { ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(x, 400, 22, 4); }
      s.blocks.forEach((b) => { ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(b.x + 5, b.y + 5, b.w, b.h); ctx.fillStyle = colors.blue; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.fillStyle = "rgba(255,255,255,.26)"; ctx.fillRect(b.x + 6, b.y + 6, b.w - 12, 5); });
      s.bits.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2.3); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }); ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(129, s.player.y + 7, 43, 51); ctx.fillStyle = s.dead ? colors.coral : colors.white; ctx.fillRect(125, s.player.y, 43, 49); ctx.fillStyle = colors.coral; ctx.fillRect(125, s.player.y, 43, 13); ctx.fillStyle = colors.ink; ctx.fillRect(151, s.player.y + 22, 6, 6); ctx.fillRect(129, s.player.y + 45, 13, 10); ctx.fillRect(154, s.player.y + 45, 13, 10);
      ctx.restore(); api.text(`${api.getScore()} HOPS`, 22, 31, 13, "#d8e3de"); api.text(`SPEED ${Math.min(5, 1 + Math.floor(s.time / 9))}`, 698, 31, 12, colors.coral, "right");
    }
    return {
      start() { s = { player: { y: 338, vy: 0 }, blocks: [], bits: [], spawnIn: 1.1, speed: 235, time: 0, jumpBuffer: 0, coyote: .1, dead: false, finishIn: 0, shake: 0, dust: Array.from({ length: 22 }, (_, i) => ({ x: Math.random() * 740, y: 75 + Math.random() * 240, size: i % 4 ? 2 : 4, speed: 9 + Math.random() * 18 })) }; },
      frame(dt) {
        s.time += dt; s.shake = Math.max(0, s.shake - dt * 6); s.bits.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 250 * dt; }); s.bits = s.bits.filter((p) => p.life > 0);
        if (s.dead) { s.finishIn -= dt; s.player.vy += 900 * dt; s.player.y += s.player.vy * dt; draw(); if (s.finishIn <= 0) api.finish("Block hit"); return; }
        s.jumpBuffer = Math.max(0, s.jumpBuffer - dt); s.coyote = Math.max(0, s.coyote - dt);
        s.speed = Math.min(410, 235 + s.time * 5); s.player.vy += 1180 * dt; s.player.y += s.player.vy * dt; if (s.player.y > 338) { s.player.y = 338; s.player.vy = 0; s.coyote = .1; }
        if (s.jumpBuffer > 0 && s.coyote > 0) launch();
        s.spawnIn -= dt; if (s.spawnIn <= 0) { spawn(); s.spawnIn = Math.max(.72, 1.35 - s.time * .008) * (.85 + Math.random() * .4); }
        s.blocks.forEach((b) => { b.x -= s.speed * dt; if (!b.counted && b.x + b.w < 125) { b.counted = true; api.addScore(1); api.beep(560, .018); } }); s.blocks = s.blocks.filter((b) => b.x > -100);
        if (s.blocks.some((b) => b.x < 166 && b.x + b.w > 127 && s.player.y + 49 > b.y + 4)) crash(); draw();
      },
      pointer() { jump(); }, key(event) { if (event.code === "Space") { event.preventDefault(); jump(); } },
    };
  },
});
