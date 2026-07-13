window.VIBE_GAMES.push({
  id: "bugs",
  name: "Bug Smash",
  description: "Click bugs for 30 seconds.",
  shortControl: "Click",
  kicker: "30 seconds",
  instruction: "Smash bugs and grab time chips",
  panel: "Click bugs. Pick up the green chips they drop.",
  hint: "Click",
  glyph: "✹",
  accent: "#e55945",
  artClass: "bug-art",
  cardArt: '<i class="bug"></i><i class="bug"></i><i class="crosshair"></i>',
  create(api) {
    let state;
    const stage = "#163129";
    const stageDeep = "#10271f";

    function spawnBug() {
      const elapsed = 30 - state.time;
      const roll = Math.random();
      const type = roll < .09 + Math.min(.08, state.combo * .008) ? "gold" : roll < .32 + Math.min(.18, elapsed * .006) ? "dash" : "plain";
      const size = type === "dash" ? 18 : type === "gold" ? 21 : 24 + Math.random() * 4;
      const direction = Math.random() < .5 ? -1 : 1;
      const speed = type === "dash" ? (78 + elapsed * 2.3) * direction : (18 + Math.random() * 22) * direction;
      state.bugs.push({
        type,
        x: 52 + Math.random() * 616,
        y: 76 + Math.random() * 276,
        size,
        life: type === "gold" ? .92 : type === "dash" ? 1.08 : 1.42 + Math.random() * .32,
        maxLife: type === "gold" ? .92 : type === "dash" ? 1.08 : 1.74,
        vx: speed,
        phase: Math.random() * Math.PI * 2,
        age: 0,
      });
    }

    function burst(x, y, color, amount = 12) {
      for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 55 + Math.random() * 150;
        state.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: .36 + Math.random() * .22, color, size: 4 + Math.floor(Math.random() * 4) });
      }
    }

    function popup(x, y, value, color) {
      state.popups.push({ x, y, value, color, life: .7 });
    }

    function drawBackdrop() {
      const { ctx, colors } = api;
      api.clear(stage);
      ctx.fillStyle = stageDeep;
      ctx.fillRect(0, 0, 720, 55);
      ctx.fillStyle = "rgba(255,255,255,.035)";
      ctx.fillRect(0, 374, 720, 31);

      state.dust.forEach((dot) => {
        ctx.globalAlpha = dot.alpha;
        ctx.fillStyle = dot.color;
        ctx.fillRect(dot.x, dot.y, dot.size, dot.size);
      });
      ctx.globalAlpha = 1;

      ctx.fillStyle = "rgba(255,255,255,.11)";
      ctx.fillRect(22, 22, 244, 8);
      ctx.fillStyle = state.time < 7 ? colors.coral : colors.moss;
      ctx.fillRect(22, 22, Math.min(244, Math.max(0, 244 * state.time / 30)), 8);
      api.text(`${Math.max(0, Math.ceil(state.time))} SEC`, 282, 31, 13, "#d8e3de");

      if (state.combo >= 2) {
        const fever = state.combo >= 8;
        api.text(fever ? `FEVER ×${state.combo}` : `COMBO ×${state.combo}`, 696, 31, 14, fever ? colors.moss : "#d8e3de", "right");
      }
    }

    function drawBug(bug) {
      const { ctx, colors } = api;
      const lifeFade = Math.min(1, bug.life * 4);
      const spawnScale = Math.min(1, bug.age * 10);
      const body = bug.type === "gold" ? colors.moss : bug.type === "dash" ? colors.blue : colors.coral;
      const dark = bug.type === "gold" ? "#245f46" : bug.type === "dash" ? "#2e5c8e" : "#8f382f";
      const wing = bug.type === "dash" ? "rgba(255,255,255,.66)" : null;

      ctx.save();
      ctx.translate(Math.round(bug.x), Math.round(bug.y + Math.sin(bug.phase + bug.age * 8) * 3));
      ctx.scale(spawnScale, spawnScale);
      ctx.globalAlpha = lifeFade;
      ctx.fillStyle = "rgba(0,0,0,.2)";
      ctx.fillRect(-bug.size + 3, bug.size - 1, bug.size * 2, 5);
      ctx.fillStyle = dark;
      for (const side of [-1, 1]) {
        ctx.fillRect(side * (bug.size - 2), -10, side * 8, 4);
        ctx.fillRect(side * (bug.size - 2), 1, side * 9, 4);
        ctx.fillRect(side * (bug.size - 2), 12, side * 7, 4);
      }
      if (wing) {
        ctx.fillStyle = wing;
        ctx.fillRect(-bug.size - 7, -16, 12, 10);
        ctx.fillRect(bug.size - 5, -16, 12, 10);
      }
      ctx.fillStyle = body;
      ctx.fillRect(-bug.size, -16, bug.size * 2, 32);
      ctx.fillStyle = dark;
      ctx.fillRect(-3, -16, 6, 32);
      ctx.fillStyle = colors.white;
      ctx.fillRect(-10, -8, 6, 6);
      ctx.fillRect(5, -8, 6, 6);
      ctx.fillStyle = colors.ink;
      ctx.fillRect(-8, -6, 3, 3);
      ctx.fillRect(7, -6, 3, 3);
      if (bug.type === "gold") {
        ctx.fillStyle = "rgba(255,255,255,.68)";
        ctx.fillRect(-bug.size + 4, -12, 8, 4);
      }
      ctx.restore();
    }

    function drawChip(chip) {
      const { ctx, colors } = api;
      const bob = Math.sin(chip.phase) * 4;
      ctx.globalAlpha = Math.min(1, chip.life * 3);
      ctx.fillStyle = "rgba(0,0,0,.24)";
      ctx.fillRect(chip.x - 15 + 4, chip.y - 15 + bob + 4, 30, 30);
      ctx.fillStyle = colors.moss;
      ctx.fillRect(chip.x - 15, chip.y - 15 + bob, 30, 30);
      ctx.fillStyle = colors.white;
      ctx.fillRect(chip.x - 8, chip.y - 8 + bob, 16, 16);
      ctx.fillStyle = colors.moss;
      ctx.fillRect(chip.x - 2, chip.y - 7 + bob, 4, 14);
      ctx.fillRect(chip.x - 7, chip.y - 2 + bob, 14, 4);
      ctx.globalAlpha = 1;
    }

    function draw() {
      const { ctx, colors } = api;
      drawBackdrop();
      ctx.save();
      if (state.shake > 0) ctx.translate((Math.random() - .5) * state.shake * 10, (Math.random() - .5) * state.shake * 7);
      state.bugs.forEach(drawBug);
      state.chips.forEach(drawChip);
      state.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life * 2.4);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      });
      state.popups.forEach((p) => {
        ctx.globalAlpha = Math.min(1, p.life * 3);
        api.text(p.value, p.x, p.y, 16, p.color, "center");
      });
      ctx.restore();
      ctx.globalAlpha = 1;

      if (state.cursor.visible) {
        const r = 16 + state.cursor.pulse * 18;
        ctx.strokeStyle = state.cursor.hit ? colors.moss : "rgba(255,255,255,.55)";
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(state.cursor.x - r), Math.round(state.cursor.y - r), Math.round(r * 2), Math.round(r * 2));
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fillRect(state.cursor.x - 2, state.cursor.y - 24, 4, 10);
        ctx.fillRect(state.cursor.x - 2, state.cursor.y + 14, 4, 10);
        ctx.fillRect(state.cursor.x - 24, state.cursor.y - 2, 10, 4);
        ctx.fillRect(state.cursor.x + 14, state.cursor.y - 2, 10, 4);
      }
      if (state.missFlash > 0) {
        ctx.globalAlpha = state.missFlash * .32;
        ctx.fillStyle = colors.coral;
        ctx.fillRect(0, 0, 720, 405);
        ctx.globalAlpha = 1;
      }
    }

    return {
      start() {
        const dustColors = ["#4f87c7", "#2f7d5a", "#e55945", "#f7f8f4"];
        state = {
          time: 30,
          bugs: [],
          chips: [],
          spawnIn: .05,
          combo: 0,
          hits: 0,
          particles: [],
          popups: [],
          cursor: { x: 360, y: 220, visible: false, pulse: 0, hit: false },
          shake: 0,
          missFlash: 0,
          dust: Array.from({ length: 28 }, (_, i) => ({ x: 24 + Math.random() * 672, y: 70 + Math.random() * 286, size: i % 3 === 0 ? 4 : 2, alpha: .07 + Math.random() * .09, color: dustColors[i % dustColors.length] })),
        };
      },
      frame(dt) {
        state.time -= dt;
        state.spawnIn -= dt;
        const elapsed = 30 - state.time;
        const spawnRate = Math.max(.24, .64 - elapsed * .011 - (state.combo >= 8 ? .08 : 0));
        if (state.spawnIn <= 0) {
          spawnBug();
          state.spawnIn = spawnRate * (.82 + Math.random() * .36);
        }

        let expired = false;
        state.bugs.forEach((bug) => {
          bug.life -= dt;
          bug.age += dt;
          bug.phase += dt * (bug.type === "dash" ? 4.6 : 2.5);
          bug.x += bug.vx * dt;
          if (bug.x < 38 || bug.x > 682) { bug.x = Math.max(38, Math.min(682, bug.x)); bug.vx *= -1; }
          if (bug.life <= 0) expired = true;
        });
        if (expired) state.combo = 0;
        state.bugs = state.bugs.filter((bug) => bug.life > 0);
        state.chips.forEach((chip) => { chip.life -= dt; chip.phase += dt * 5; chip.y += chip.vy * dt; });
        state.chips = state.chips.filter((chip) => chip.life > 0 && chip.y < 365);

        state.particles.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 95 * dt; });
        state.particles = state.particles.filter((p) => p.life > 0);
        state.popups.forEach((p) => { p.life -= dt; p.y -= 34 * dt; });
        state.popups = state.popups.filter((p) => p.life > 0);
        state.cursor.pulse = Math.max(0, state.cursor.pulse - dt * 4.5);
        state.shake = Math.max(0, state.shake - dt * 5);
        state.missFlash = Math.max(0, state.missFlash - dt * 3.5);
        draw();
        if (state.time <= 0) api.finish("Time's up");
      },
      pointer({ x, y }) {
        state.cursor = { x, y, visible: true, pulse: 1, hit: false };
        for (let i = state.chips.length - 1; i >= 0; i--) {
          const chip = state.chips[i];
          if (Math.hypot(x - chip.x, y - chip.y - Math.sin(chip.phase) * 4) <= 24) {
            state.chips.splice(i, 1);
            state.time = Math.min(34, state.time + 2.5);
            api.addScore(2);
            api.impact({ x, y, color: api.colors.moss, strength: 1.45, freeze: .022 });
            api.beep(920, .055);
            burst(x, y, api.colors.moss, 18);
            popup(x, y - 28, "TIME +2", api.colors.white);
            state.cursor.hit = true;
            return;
          }
        }
        for (let i = state.bugs.length - 1; i >= 0; i--) {
          const bug = state.bugs[i];
          if (Math.hypot(x - bug.x, y - bug.y) <= bug.size + 13) {
            state.bugs.splice(i, 1);
            state.combo += 1;
            const base = bug.type === "gold" ? 3 : bug.type === "dash" ? 2 : 1;
            const points = base + Math.floor(state.combo / 6);
            api.addScore(points);
            api.impact({ x, y, color: bug.type === "gold" ? api.colors.moss : bug.type === "dash" ? api.colors.blue : api.colors.coral, strength: bug.type === "gold" ? 1.65 : bug.type === "dash" ? 1.1 : .72, freeze: bug.type === "gold" ? .03 : .012 });
            api.beep((bug.type === "gold" ? 690 : 430) + state.combo * 10, .026);
            burst(x, y, bug.type === "gold" ? api.colors.moss : bug.type === "dash" ? api.colors.blue : api.colors.coral, bug.type === "gold" ? 18 : 12);
            popup(x, y - 26, `+${points}`, bug.type === "gold" ? api.colors.moss : api.colors.white);
            state.hits += 1;
            if (state.hits === 1 || bug.type === "gold" || Math.random() < .18) state.chips.push({ x, y: Math.min(338, y + 8), vy: 10, life: 2.25, phase: Math.random() * Math.PI * 2 });
            if (state.combo % 5 === 0) popup(x, y - 50, state.combo >= 10 ? `FEVER ×${state.combo}` : `RUSH ×${state.combo}`, api.colors.moss);
            state.cursor.hit = true;
            state.shake = bug.type === "gold" ? .8 : .42;
            return;
          }
        }
        state.combo = 0;
        state.missFlash = .28;
        api.beep(150, .018);
      },
    };
  },
});
