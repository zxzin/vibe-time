window.VIBE_GAMES.push({
  id: "dodge",
  name: "Lane Dodge",
  description: "Move left or right. Do not crash.",
  shortControl: "← → / Click",
  kicker: "Three lanes",
  instruction: "Dodge blocks and collect shields",
  panel: "Move left or right. Green capsules block one crash.",
  hint: "← → / Click a lane",
  glyph: "◆",
  accent: "#4f87c7",
  artClass: "dodge-art",
  cardArt: '<i class="meteor"></i><i class="meteor"></i><i class="ship"></i>',
  laneControls: true,
  create(api) {
    let state;
    const horizonY = 58;
    const roadBottomY = 405;

    function roadEdges(y) {
      const t = Math.max(0, Math.min(1, (y - horizonY) / (roadBottomY - horizonY)));
      return { left: 222 + (62 - 222) * t, right: 498 + (658 - 498) * t, t };
    }

    function laneCenter(lane, y) {
      const edge = roadEdges(y);
      return edge.left + (edge.right - edge.left) * (lane + .5) / 3;
    }

    function spawnPattern() {
      const doubleChance = state.time > 9 ? Math.min(.48, .18 + state.time * .008) : 0;
      let lanes;
      if (Math.random() < doubleChance) {
        const safe = Math.floor(Math.random() * 3);
        lanes = [0, 1, 2].filter((lane) => lane !== safe);
      } else {
        lanes = [Math.floor(Math.random() * 3)];
      }
      const safeLanes = [0, 1, 2].filter((lane) => !lanes.includes(lane));
      const pickupLane = state.rowIndex === 0 || Math.random() < .3 ? safeLanes[Math.floor(Math.random() * safeLanes.length)] : null;
      state.rows.push({ lanes, pickupLane, pickupTaken: false, y: horizonY - 32, warning: .48, counted: false, color: state.rowIndex++ % 3 });
    }

    function addTrail() {
      state.trail.push({ x: state.playerX + (Math.random() - .5) * 20, y: 379, life: .34 + Math.random() * .16, size: 4 + Math.floor(Math.random() * 4), color: Math.random() < .3 ? api.colors.coral : api.colors.moss });
    }

    function crash() {
      if (state.crashed) return;
      state.crashed = true;
      state.crashTimer = .58;
      state.shake = 1;
      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 180;
        state.burst.push({ x: state.playerX, y: 357, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: .45 + Math.random() * .22, size: 4 + Math.floor(Math.random() * 5), color: i % 3 === 0 ? api.colors.blue : api.colors.coral });
      }
      api.beep(120, .12);
    }

    function drawRoad() {
      const { ctx } = api;
      api.clear("#10251f");
      ctx.fillStyle = "#0d211b";
      ctx.fillRect(0, 0, 720, 54);

      state.dust.forEach((dot) => {
        const y = (dot.y + state.time * dot.speed) % 350 + 55;
        ctx.globalAlpha = dot.alpha;
        ctx.fillStyle = dot.color;
        ctx.fillRect(dot.x, y, dot.size, dot.size);
      });
      ctx.globalAlpha = 1;

      ctx.beginPath();
      ctx.moveTo(222, horizonY);
      ctx.lineTo(498, horizonY);
      ctx.lineTo(658, roadBottomY);
      ctx.lineTo(62, roadBottomY);
      ctx.closePath();
      ctx.fillStyle = "#17362d";
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,.18)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(222, horizonY); ctx.lineTo(62, roadBottomY);
      ctx.moveTo(498, horizonY); ctx.lineTo(658, roadBottomY);
      ctx.stroke();

      for (let divider = 1; divider < 3; divider++) {
        const topX = 222 + (498 - 222) * divider / 3;
        const bottomX = 62 + (658 - 62) * divider / 3;
        ctx.setLineDash([10, 14]);
        ctx.strokeStyle = "rgba(255,255,255,.14)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(bottomX, roadBottomY);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    function drawWarning(row) {
      const { ctx, colors } = api;
      const on = Math.floor(row.warning * 12) % 2 === 0;
      row.lanes.forEach((lane) => {
        const x = laneCenter(lane, 72);
        ctx.globalAlpha = on ? .9 : .28;
        ctx.fillStyle = colors.coral;
        ctx.fillRect(Math.round(x - 12), 63, 8, 8);
        ctx.fillRect(Math.round(x + 4), 63, 8, 8);
        ctx.fillStyle = "rgba(255,255,255,.62)";
        ctx.fillRect(Math.round(x - 2), 77, 4, 10);
      });
      ctx.globalAlpha = 1;
    }

    function drawObstacle(row, lane) {
      const { ctx, colors } = api;
      const edge = roadEdges(row.y);
      const scale = .44 + edge.t * .62;
      const width = 86 * scale;
      const height = 48 * scale;
      const x = laneCenter(lane, row.y) - width / 2;
      const color = row.color === 1 ? colors.coral : row.color === 2 ? "#6f9dbf" : colors.blue;
      ctx.fillStyle = "rgba(0,0,0,.24)";
      ctx.fillRect(Math.round(x + 4), Math.round(row.y + height), Math.round(width - 8), Math.max(3, Math.round(6 * scale)));
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(row.y), Math.round(width), Math.round(height));
      ctx.fillStyle = "rgba(255,255,255,.23)";
      ctx.fillRect(Math.round(x + 9 * scale), Math.round(row.y + 8 * scale), Math.round(width - 18 * scale), Math.max(3, Math.round(5 * scale)));
      ctx.fillStyle = "rgba(0,0,0,.14)";
      ctx.fillRect(Math.round(x + 9 * scale), Math.round(row.y + height - 9 * scale), Math.round(width - 18 * scale), Math.max(3, Math.round(5 * scale)));
    }

    function drawPickup(row) {
      if (row.pickupLane === null || row.pickupTaken) return;
      const { ctx, colors } = api;
      const edge = roadEdges(row.y);
      const scale = .42 + edge.t * .58;
      const x = laneCenter(row.pickupLane, row.y);
      const size = 28 * scale;
      ctx.fillStyle = "rgba(0,0,0,.24)";
      ctx.fillRect(x - size / 2 + 4, row.y - size / 2 + 4, size, size);
      ctx.fillStyle = colors.moss;
      ctx.fillRect(x - size / 2, row.y - size / 2, size, size);
      ctx.fillStyle = colors.white;
      ctx.fillRect(x - size * .18, row.y - size * .38, size * .36, size * .76);
      ctx.fillRect(x - size * .38, row.y - size * .18, size * .76, size * .36);
    }

    function drawPlayer() {
      const { ctx, colors } = api;
      const x = state.playerX;
      const y = 343;
      ctx.save();
      ctx.translate(x, y);
      if (state.crashed) ctx.rotate(Math.sin(state.crashTimer * 34) * .12);
      ctx.fillStyle = "rgba(0,0,0,.26)";
      ctx.fillRect(-28, 45, 56, 7);
      ctx.fillStyle = state.crashed ? colors.coral : colors.moss;
      ctx.fillRect(-28, 10, 56, 35);
      ctx.fillRect(-20, 2, 40, 12);
      ctx.fillStyle = colors.white;
      ctx.fillRect(-13, 8, 26, 18);
      ctx.fillStyle = colors.ink;
      ctx.fillRect(-8, 13, 16, 9);
      ctx.fillStyle = colors.blue;
      ctx.fillRect(-24, 36, 10, 8);
      ctx.fillRect(14, 36, 10, 8);
      if (state.shield) { ctx.strokeStyle = colors.white; ctx.lineWidth = 4; ctx.strokeRect(-36, -7, 72, 62); ctx.fillStyle = colors.moss; ctx.fillRect(-4, -15, 8, 8); }
      ctx.restore();
    }

    function draw() {
      const { ctx, colors } = api;
      drawRoad();
      ctx.save();
      if (state.shake > 0) ctx.translate((Math.random() - .5) * state.shake * 13, (Math.random() - .5) * state.shake * 8);

      state.rows.forEach((row) => {
        if (row.warning > 0) drawWarning(row);
        else { row.lanes.forEach((lane) => drawObstacle(row, lane)); drawPickup(row); }
      });
      state.trail.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life * 2.5);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      });
      drawPlayer();
      state.burst.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life * 2.4);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      });
      ctx.restore();
      ctx.globalAlpha = 1;

      api.text(`${api.getScore()} CLEARED`, 22, 31, 13, "#d8e3de");
      const speedLevel = Math.min(5, 1 + Math.floor((state.speed - 170) / 42));
      api.text(`SPEED ${"■".repeat(speedLevel)}${"□".repeat(5 - speedLevel)}`, 698, 31, 12, colors.blue, "right");
      if (state.shield) api.text("SHIELD READY", 360, 31, 12, colors.moss, "center");
      if (state.callout.life > 0) {
        ctx.globalAlpha = Math.min(1, state.callout.life * 4);
        api.text(state.callout.text, 360, 306, 15, state.callout.color, "center");
        ctx.globalAlpha = 1;
      }
    }

    function setLane(lane) {
      if (state.crashed) return;
      const next = Math.max(0, Math.min(2, lane));
      if (next === state.lane) return;
      state.lane = next;
      state.targetX = laneCenter(next, 360);
      state.lanePulse = .18;
      state.lastMoveAt = state.time;
      api.beep(260 + next * 72, .022);
    }

    function move(direction) { setLane(state.lane + direction); }

    return {
      start() {
        state = {
          time: 0,
          speed: 170,
          lane: 1,
          playerX: laneCenter(1, 360),
          targetX: laneCenter(1, 360),
          rows: [],
          rowIndex: 0,
          spawnIn: .28,
          trail: [],
          trailIn: 0,
          burst: [],
          crashed: false,
          crashTimer: 0,
          shake: 0,
          lanePulse: 0,
          shield: 0,
          cleanStreak: 0,
          lastMoveAt: -10,
          callout: { text: "", color: api.colors.white, life: 0 },
          dust: Array.from({ length: 30 }, (_, i) => ({ x: 12 + Math.random() * 696, y: Math.random() * 350, speed: 9 + Math.random() * 22, size: i % 5 === 0 ? 4 : 2, alpha: .06 + Math.random() * .12, color: i % 3 === 0 ? api.colors.blue : i % 3 === 1 ? api.colors.coral : api.colors.moss })),
        };
      },
      frame(dt) {
        state.time += dt;
        state.shake = Math.max(0, state.shake - dt * 4.8);
        state.lanePulse = Math.max(0, state.lanePulse - dt);
        state.callout.life = Math.max(0, state.callout.life - dt * 1.8);
        state.speed = Math.min(390, 170 + state.time * 5.5);
        state.playerX += (state.targetX - state.playerX) * Math.min(1, dt * 15);

        state.trailIn -= dt;
        if (!state.crashed && state.trailIn <= 0) { addTrail(); state.trailIn = .055; }
        state.trail.forEach((p) => { p.life -= dt; p.y += 95 * dt; });
        state.trail = state.trail.filter((p) => p.life > 0 && p.y < 420);
        state.burst.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; });
        state.burst = state.burst.filter((p) => p.life > 0);

        if (state.crashed) {
          state.crashTimer -= dt;
          draw();
          if (state.crashTimer <= 0) api.finish("Crash!");
          return;
        }

        state.spawnIn -= dt;
        if (state.spawnIn <= 0) {
          spawnPattern();
          state.spawnIn = Math.max(.48, .98 - state.time * .012) * (.86 + Math.random() * .22);
        }

        state.rows.forEach((row) => {
          if (row.warning > 0) row.warning -= dt;
          else row.y += state.speed * dt;
          if (row.warning <= 0 && row.pickupLane !== null && !row.pickupTaken && row.y > 300 && row.y < 390 && Math.abs(laneCenter(row.pickupLane, row.y) - state.playerX) < 44) {
            row.pickupTaken = true;
            state.shield = 1;
            api.addScore(2);
            state.callout = { text: "SHIELD PICKUP +2", color: api.colors.moss, life: 1 };
            api.impact({ x: state.playerX, y: 350, color: api.colors.moss, strength: 1.35, freeze: .018 });
            api.beep(880, .045);
          }
          if (!row.counted && row.y > 392) {
            row.counted = true;
            state.cleanStreak += 1;
            const near = row.lanes.length === 2 && state.time - state.lastMoveAt < .42;
            const milestone = state.cleanStreak % 6 === 0;
            const points = (row.lanes.length === 2 ? 2 : 1) + (near ? 2 : milestone ? 1 : 0);
            api.addScore(points);
            if (near || milestone) {
              state.callout = { text: near ? `NEAR MISS +${points}` : `FLOW ×${state.cleanStreak}`, color: near ? api.colors.white : api.colors.moss, life: 1 };
              api.impact({ x: state.playerX, y: 360, color: near ? api.colors.blue : api.colors.moss, strength: near ? 1.45 : 1.05, freeze: near ? .022 : .012 });
            }
            api.beep(510 + Math.min(190, api.getScore() * 4), near ? .028 : .014);
          }
        });

        const collisionRow = state.rows.find((row) => {
          if (row.warning > 0 || row.y < 315 || row.y > 388) return false;
          return row.lanes.some((lane) => Math.abs(laneCenter(lane, row.y) - state.playerX) < 48);
        });
        if (collisionRow && state.shield) {
          state.shield = 0;
          collisionRow.y = 460;
          state.shake = .65;
          state.callout = { text: "SHIELD SAVE", color: api.colors.white, life: 1 };
          api.impact({ x: state.playerX, y: 355, color: api.colors.moss, strength: 1.8, freeze: .03 });
          api.beep(940, .06);
        } else if (collisionRow) crash();
        state.rows = state.rows.filter((row) => row.y < 435);
        draw();
      },
      pointer({ x }) {
        const centers = [0, 1, 2].map((lane) => laneCenter(lane, 360));
        let nearest = 0;
        for (let lane = 1; lane < centers.length; lane++) if (Math.abs(x - centers[lane]) < Math.abs(x - centers[nearest])) nearest = lane;
        setLane(nearest);
      },
      move,
      key(event) {
        if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
      },
    };
  },
});
