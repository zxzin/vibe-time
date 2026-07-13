window.VIBE_GAMES.push({
  id: "flap",
  name: "Flap Byte",
  description: "Click to flap through the gaps.",
  shortControl: "Click / Space",
  kicker: "One button",
  instruction: "Flap through gates and grab glide bytes",
  panel: "Click to flap. Green bytes soften gravity for a moment.",
  hint: "Click / Space",
  glyph: "◆",
  accent: "#4f87c7",
  artClass: "flap-art",
  cardArt: '<i class="flap-gate"></i><i class="flap-bird"></i>',
  create(api) {
    let state;

    function addGate(x = 760, forceByte = false) {
      const gap = Math.max(108, 142 - state.time * .65);
      state.gates.push({ x, width: 62, gapY: 86 + Math.random() * (228 - gap), gap, counted: false, byte: forceByte || Math.random() < .5, byteTaken: false });
    }

    function flap() {
      if (state.crashed) return;
      state.started = true;
      state.bird.vy = -330;
      state.flapFlash = .18;
      api.beep(390 + Math.min(180, api.getScore() * 5), .022);
      for (let i = 0; i < 5; i++) state.trail.push({ x: state.bird.x - 18, y: state.bird.y + (Math.random() - .5) * 12, vx: -70 - Math.random() * 70, life: .32, size: 4 + i % 2, color: i % 2 ? api.colors.blue : api.colors.white });
    }

    function crash() {
      if (state.crashed) return;
      state.crashed = true;
      state.crashIn = .55;
      state.shake = 1;
      api.beep(130, .1);
      for (let i = 0; i < 18; i++) state.trail.push({ x: state.bird.x, y: state.bird.y, vx: (Math.random() - .5) * 240, vy: (Math.random() - .5) * 220, life: .5, size: 4 + i % 4, color: i % 3 === 0 ? api.colors.coral : api.colors.blue });
    }

    function draw() {
      const { ctx, colors } = api;
      api.clear("#10271f");
      ctx.fillStyle = "#0d211b";
      ctx.fillRect(0, 0, 720, 54);
      state.dust.forEach((dot) => {
        const x = (dot.x - state.time * dot.speed + 760) % 760 - 20;
        ctx.globalAlpha = dot.alpha;
        ctx.fillStyle = dot.color;
        ctx.fillRect(x, dot.y, dot.size, dot.size);
      });
      ctx.globalAlpha = 1;

      ctx.save();
      if (state.shake > 0) ctx.translate((Math.random() - .5) * 9 * state.shake, (Math.random() - .5) * 6 * state.shake);
      state.gates.forEach((gate) => {
        ctx.fillStyle = "rgba(0,0,0,.22)";
        ctx.fillRect(gate.x + 5, 54, gate.width, gate.gapY - 49);
        ctx.fillRect(gate.x + 5, gate.gapY + gate.gap + 5, gate.width, 405 - gate.gapY - gate.gap);
        ctx.fillStyle = colors.moss;
        ctx.fillRect(gate.x, 54, gate.width, gate.gapY - 54);
        ctx.fillRect(gate.x, gate.gapY + gate.gap, gate.width, 405 - gate.gapY - gate.gap);
        ctx.fillStyle = "rgba(255,255,255,.2)";
        ctx.fillRect(gate.x + 8, 54, 5, Math.max(0, gate.gapY - 54));
        ctx.fillRect(gate.x + 8, gate.gapY + gate.gap, 5, 405 - gate.gapY - gate.gap);
        ctx.fillStyle = colors.white;
        ctx.fillRect(gate.x - 6, gate.gapY - 8, gate.width + 12, 8);
        ctx.fillRect(gate.x - 6, gate.gapY + gate.gap, gate.width + 12, 8);
        if (gate.byte && !gate.byteTaken) { const bx = gate.x + gate.width / 2; const by = gate.gapY + gate.gap / 2; ctx.fillStyle = "rgba(22,140,97,.22)"; ctx.fillRect(bx - 17, by - 17, 34, 34); ctx.fillStyle = colors.moss; ctx.fillRect(bx - 11, by - 11, 22, 22); ctx.fillStyle = colors.white; ctx.fillRect(bx - 4, by - 4, 8, 8); }
      });

      state.trail.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life * 2.5);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      });
      ctx.globalAlpha = 1;

      const bird = state.bird;
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.rotate(Math.max(-.35, Math.min(.48, bird.vy / 650)));
      ctx.fillStyle = "rgba(0,0,0,.22)";
      ctx.fillRect(-19, 18, 38, 5);
      ctx.fillStyle = state.crashed ? colors.coral : colors.white;
      ctx.fillRect(-18, -14, 36, 28);
      ctx.fillStyle = colors.blue;
      ctx.fillRect(-20, 1, 18, 12);
      ctx.fillStyle = colors.coral;
      ctx.fillRect(18, -4, 10, 8);
      ctx.fillStyle = colors.ink;
      ctx.fillRect(6, -8, 5, 5);
      ctx.restore();
      ctx.restore();

      api.text(`${api.getScore()} GAPS`, 22, 31, 13, "#d8e3de");
      api.text(`SPEED ${Math.min(5, 1 + Math.floor(state.time / 8))}`, 698, 31, 12, colors.blue, "right");
      if (state.glideFor > 0) api.text(`GLIDE ${state.glideFor.toFixed(1)}`, 360, 31, 12, colors.moss, "center");
      if (state.callout.life > 0) {
        ctx.globalAlpha = Math.min(1, state.callout.life * 4);
        api.text(state.callout.text, 360, 94, 16, state.callout.color, "center");
        ctx.globalAlpha = 1;
      }
      if (!state.started) api.text("CLICK TO FLY", 360, 350, 15, colors.white, "center");
    }

    return {
      start() {
        state = {
          bird: { x: 160, y: 205, vy: 0 },
          gates: [],
          spawnIn: .85,
          time: 0,
          started: false,
          crashed: false,
          crashIn: 0,
          shake: 0,
          flapFlash: 0,
          trail: [],
          perfectStreak: 0,
          glideFor: 0,
          callout: { text: "", color: api.colors.white, life: 0 },
          dust: Array.from({ length: 26 }, (_, i) => ({ x: Math.random() * 740, y: 68 + Math.random() * 315, size: i % 5 === 0 ? 4 : 2, speed: 8 + Math.random() * 20, alpha: .06 + Math.random() * .12, color: i % 3 === 0 ? api.colors.blue : i % 3 === 1 ? api.colors.coral : api.colors.moss })),
        };
        addGate(610, true);
      },
      frame(dt) {
        if (!state.started) { draw(); return; }
        state.time += dt;
        state.glideFor = Math.max(0, state.glideFor - dt);
        state.shake = Math.max(0, state.shake - dt * 5);
        state.callout.life = Math.max(0, state.callout.life - dt * 1.8);
        state.trail.forEach((p) => { p.life -= dt; p.x += p.vx * dt; if (p.vy) { p.y += p.vy * dt; p.vy += 180 * dt; } });
        state.trail = state.trail.filter((p) => p.life > 0);
        if (state.crashed) {
          state.bird.vy += 850 * dt;
          state.bird.y += state.bird.vy * dt;
          state.crashIn -= dt;
          draw();
          if (state.crashIn <= 0) api.finish("Gate hit");
          return;
        }

        state.bird.vy += (state.glideFor > 0 ? 610 : 820) * dt;
        state.bird.y += state.bird.vy * dt;
        const speed = Math.min(285, 170 + state.time * 4.2);
        state.gates.forEach((gate) => {
          gate.x -= speed * dt;
          if (gate.byte && !gate.byteTaken) {
            const bx = gate.x + gate.width / 2;
            const by = gate.gapY + gate.gap / 2;
            if (Math.abs(bx - state.bird.x) < 27 && Math.abs(by - state.bird.y) < 25) {
              gate.byteTaken = true;
              state.glideFor = 2.8;
              api.addScore(2);
              state.callout = { text: "GLIDE BYTE +2", color: api.colors.moss, life: 1 };
              api.impact({ x: state.bird.x, y: state.bird.y, color: api.colors.moss, strength: 1.4, freeze: .02 });
              api.beep(900, .05);
            }
          }
          if (!gate.counted && gate.x + gate.width < state.bird.x) {
            gate.counted = true;
            const centerMiss = Math.abs(state.bird.y - (gate.gapY + gate.gap / 2));
            const perfect = centerMiss < 22;
            state.perfectStreak = perfect ? state.perfectStreak + 1 : 0;
            const points = perfect ? 2 + Math.floor(state.perfectStreak / 4) : 1;
            api.addScore(points);
            if (perfect) {
              state.callout = { text: state.perfectStreak >= 3 ? `CENTER ×${state.perfectStreak}` : `CENTER +${points}`, color: api.colors.moss, life: 1 };
              api.impact({ x: state.bird.x, y: state.bird.y, color: api.colors.moss, strength: state.perfectStreak >= 4 ? 1.55 : 1.05, freeze: .018 });
            }
            api.beep(perfect ? 720 + Math.min(160, state.perfectStreak * 18) : 530, perfect ? .035 : .018);
          }
        });
        state.gates = state.gates.filter((gate) => gate.x > -90);
        state.spawnIn -= dt;
        if (state.spawnIn <= 0) { addGate(); state.spawnIn = Math.max(1.05, 1.48 - state.time * .008); }

        const birdLeft = state.bird.x - 17;
        const birdRight = state.bird.x + 18;
        const birdTop = state.bird.y - 13;
        const birdBottom = state.bird.y + 14;
        const hitGate = state.gates.some((gate) => birdRight > gate.x && birdLeft < gate.x + gate.width && (birdTop < gate.gapY || birdBottom > gate.gapY + gate.gap));
        if (hitGate || birdTop < 55 || birdBottom > 404) crash();
        draw();
      },
      pointer() { flap(); },
      key(event) { if (event.code === "Space") { event.preventDefault(); flap(); } },
    };
  },
});
