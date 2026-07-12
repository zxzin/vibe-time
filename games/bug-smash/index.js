window.VIBE_GAMES.push({
  id: "bugs",
  name: "Bug Smash",
  description: "See a bug? Click it. You have 30 seconds.",
  shortControl: "Mouse only",
  kicker: "30-second speed round",
  instruction: "Click every bug you see",
  panel: "Click bugs as they appear. Consecutive hits earn bonus points.",
  hint: "Click bugs",
  glyph: "✹",
  accent: "#e55945",
  artClass: "bug-art",
  cardArt: '<i class="bug"></i><i class="bug"></i><i class="crosshair"></i>',
  create(api) {
    let state;

    function spawnBug() {
      const radius = 19 + Math.random() * 12;
      state.bugs.push({ x: 50 + Math.random() * 620, y: 55 + Math.random() * 285, r: radius, life: 1.15 + Math.random() * .55, angle: Math.random() * 6.28 });
    }

    function draw() {
      const { ctx, colors } = api;
      api.clear("#213c31");
      api.text(`${Math.max(0, Math.ceil(state.time))} SEC`, 24, 35, 15, "#c9d8d1");
      if (state.combo >= 3) api.text(`COMBO ×${state.combo}`, 696, 35, 15, colors.amber, "right");
      state.bugs.forEach((bug) => {
        ctx.save(); ctx.translate(bug.x, bug.y); ctx.rotate(Math.sin(bug.angle) * .12); ctx.globalAlpha = Math.min(1, bug.life * 3);
        ctx.strokeStyle = "#11271f"; ctx.lineWidth = 5; ctx.lineCap = "round";
        for (const side of [-1, 1]) for (const yy of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(side * 12, yy); ctx.lineTo(side * (bug.r + 8), yy + side * 5); ctx.stroke(); }
        ctx.beginPath(); ctx.ellipse(0, 0, bug.r, bug.r * .78, 0, 0, Math.PI * 2); ctx.fillStyle = colors.coral; ctx.fill();
        ctx.fillStyle = "#943b31"; ctx.fillRect(-2, -bug.r * .7, 4, bug.r * 1.4);
        ctx.fillStyle = colors.white; ctx.beginPath(); ctx.arc(-7, -5, 3.5, 0, 7); ctx.arc(7, -5, 3.5, 0, 7); ctx.fill();
        ctx.fillStyle = colors.ink; ctx.beginPath(); ctx.arc(-7, -5, 1.7, 0, 7); ctx.arc(7, -5, 1.7, 0, 7); ctx.fill(); ctx.restore();
      });
      state.particles.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life * 2); api.roundRect(p.x, p.y, 7, 7, 1, colors.amber); });
      ctx.globalAlpha = 1;
    }

    return {
      start() { state = { time: 30, bugs: [], spawnIn: 0, combo: 0, particles: [] }; },
      frame(dt) {
        state.time -= dt; state.spawnIn -= dt;
        if (state.spawnIn <= 0) { spawnBug(); state.spawnIn = Math.max(.28, .7 - (30 - state.time) * .012); }
        state.bugs.forEach((bug) => { bug.life -= dt; bug.angle += dt * 2.5; });
        if (state.bugs.some((bug) => bug.life <= 0)) state.combo = 0;
        state.bugs = state.bugs.filter((bug) => bug.life > 0);
        state.particles.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; });
        state.particles = state.particles.filter((p) => p.life > 0);
        draw();
        if (state.time <= 0) api.finish("Time's up");
      },
      pointer({ x, y }) {
        for (let i = state.bugs.length - 1; i >= 0; i--) {
          const bug = state.bugs[i];
          if (Math.hypot(x - bug.x, y - bug.y) <= bug.r + 8) {
            state.bugs.splice(i, 1); state.combo += 1;
            api.addScore(1 + Math.floor(state.combo / 5)); api.beep(440 + state.combo * 12, .025);
            for (let p = 0; p < 8; p++) state.particles.push({ x, y, vx: (Math.random() - .5) * 160, vy: (Math.random() - .5) * 160, life: .45 });
            return;
          }
        }
        state.combo = 0;
      },
    };
  },
});
