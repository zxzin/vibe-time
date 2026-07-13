window.VIBE_GAMES.push({
  id: "stack",
  name: "Stack Drop",
  description: "Click to drop the block.",
  shortControl: "Click / Space",
  kicker: "One button",
  instruction: "Drop blocks and land boost blocks",
  panel: "Line up each block. Green cores widen the next one.",
  hint: "Click / Space",
  glyph: "▰",
  accent: "#2f7d5a",
  artClass: "stack-art",
  cardArt: '<i class="block"></i><i class="block"></i><i class="block"></i><i class="block"></i><i class="drop"></i>',
  create(api) {
    let state;
    const palette = ["#2f7d5a", "#77a98e", "#4f87c7", "#e55945", "#d9e8e1", "#f7f8f4"];

    function blockColor(index) { return palette[index % palette.length]; }

    function drawBackdrop() {
      const { ctx, colors } = api;
      api.clear("#142c25");
      ctx.fillStyle = "#10251f";
      ctx.fillRect(0, 0, 720, 54);
      ctx.fillStyle = "rgba(255,255,255,.035)";
      ctx.fillRect(0, 347, 720, 58);

      state.dust.forEach((dot) => {
        ctx.globalAlpha = dot.alpha;
        ctx.fillStyle = dot.color;
        ctx.fillRect(dot.x, dot.y, dot.size, dot.size);
      });
      ctx.globalAlpha = 1;

      state.skyline.forEach((building) => {
        ctx.fillStyle = building.color;
        ctx.fillRect(building.x, 347 - building.h, building.w, building.h);
        ctx.fillStyle = "rgba(79,135,199,.18)";
        for (let y = 355 - building.h; y < 338; y += 15) {
          for (let x = building.x + 7; x < building.x + building.w - 5; x += 12) ctx.fillRect(x, y, 4, 5);
        }
      });

      api.text(`${api.getScore()} HIGH`, 22, 31, 13, "#d8e3de");
      const speedLevel = Math.min(5, 1 + Math.floor((state.speed - 170) / 48));
      api.text(`SPEED ${"■".repeat(speedLevel)}${"□".repeat(5 - speedLevel)}`, 698, 31, 12, colors.moss, "right");
    }

    function drawBlock(block, moving = false) {
      const { ctx } = api;
      const color = moving ? "#f7f8f4" : blockColor(block.color);
      ctx.fillStyle = "rgba(0,0,0,.22)";
      ctx.fillRect(Math.round(block.x + 4), Math.round(block.y + block.h), Math.max(0, Math.round(block.w - 8)), 5);
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(block.x), Math.round(block.y), Math.round(block.w), block.h);
      ctx.fillStyle = moving ? "rgba(47,125,90,.28)" : "rgba(255,255,255,.2)";
      ctx.fillRect(Math.round(block.x + 5), Math.round(block.y + 5), Math.max(0, Math.round(block.w - 10)), 4);
      ctx.fillStyle = moving ? "rgba(47,125,90,.42)" : "rgba(0,0,0,.12)";
      ctx.fillRect(Math.round(block.x + 5), Math.round(block.y + block.h - 6), Math.max(0, Math.round(block.w - 10)), 4);
      if (moving && block.power && block.w >= 34) {
        ctx.fillStyle = api.colors.moss;
        ctx.fillRect(Math.round(block.x + block.w / 2 - 12), Math.round(block.y + 5), 24, block.h - 10);
        ctx.fillStyle = api.colors.white;
        ctx.fillRect(Math.round(block.x + block.w / 2 - 3), Math.round(block.y + 9), 6, block.h - 18);
      }
    }

    function drawOffcut(piece) {
      const { ctx } = api;
      ctx.save();
      ctx.translate(piece.x + piece.w / 2, piece.y + piece.h / 2);
      ctx.rotate(piece.rotation);
      ctx.fillStyle = blockColor(piece.color);
      ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
      ctx.fillStyle = "rgba(255,255,255,.18)";
      ctx.fillRect(-piece.w / 2 + 4, -piece.h / 2 + 4, Math.max(0, piece.w - 8), 4);
      ctx.restore();
    }

    function draw() {
      const { ctx, colors } = api;
      drawBackdrop();
      ctx.save();
      if (state.shake > 0) ctx.translate((Math.random() - .5) * state.shake * 12, (Math.random() - .5) * state.shake * 7);

      state.blocks.forEach((block) => drawBlock(block));
      state.offcuts.forEach(drawOffcut);

      const moving = state.moving;
      if (moving) {
        ctx.globalAlpha = state.failed ? .86 : .16;
        if (!state.failed) {
          ctx.fillStyle = colors.moss;
          ctx.fillRect(Math.round(moving.x - moving.dir * 20), Math.round(moving.y + 7), Math.round(moving.w), moving.h - 14);
        }
        ctx.globalAlpha = 1;
        if (state.failed) {
          ctx.save();
          ctx.translate(moving.x + moving.w / 2, moving.y + moving.h / 2);
          ctx.rotate(moving.rotation);
          drawBlock({ x: -moving.w / 2, y: -moving.h / 2, w: moving.w, h: moving.h, color: state.blocks.length, power: moving.power }, true);
          ctx.restore();
        } else {
          drawBlock(moving, true);
        }
      }

      if (state.landingPulse > 0 && state.blocks.length > 1) {
        const top = state.blocks[state.blocks.length - 1];
        ctx.globalAlpha = state.landingPulse;
        ctx.fillStyle = state.perfect > 0 ? colors.moss : colors.white;
        ctx.fillRect(top.x - 12, top.y - 4, top.w + 24, 3);
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      if (state.callout.life > 0) {
        const rise = (1 - state.callout.life) * 18;
        ctx.globalAlpha = Math.min(1, state.callout.life * 4);
        api.text(state.callout.text, 360, 92 - rise, 18, state.callout.color, "center");
        ctx.globalAlpha = 1;
      }

      if (!state.failed) {
        const below = state.blocks[state.blocks.length - 1];
        ctx.globalAlpha = .22;
        ctx.fillStyle = colors.white;
        ctx.fillRect(Math.round(below.x), Math.round(state.moving.y + state.moving.h + 7), Math.round(below.w), 2);
        ctx.globalAlpha = 1;
        if (state.moving.power) api.text("BOOST BLOCK", 360, 78, 12, colors.moss, "center");
      }
    }

    function makeOffcut(moving, below, overlapLeft, overlapRight) {
      let x;
      let width;
      let direction;
      if (moving.x < overlapLeft) {
        x = moving.x;
        width = overlapLeft - moving.x;
        direction = -1;
      } else {
        x = overlapRight;
        width = moving.x + moving.w - overlapRight;
        direction = 1;
      }
      if (width > 2) state.offcuts.push({ x, y: moving.y, w: width, h: moving.h, vx: direction * (55 + width), vy: 25, rotation: 0, spin: direction * (1.2 + width * .012), color: state.blocks.length });
    }

    function failDrop() {
      state.failed = true;
      state.failTimer = .72;
      state.moving.vx = state.moving.dir * state.speed * .48;
      state.moving.vy = 40;
      state.moving.rotation = 0;
      state.shake = 1;
      state.callout = { text: "MISS", color: api.colors.coral, life: 1 };
      api.beep(150, .08);
    }

    function drop() {
      if (state.failed || state.lock > 0) return;
      state.lock = .075;
      const below = state.blocks[state.blocks.length - 1];
      const moving = state.moving;
      const powered = moving.power;
      const delta = moving.x - below.x;
      const perfect = Math.abs(delta) <= 7;
      const overlapLeft = perfect ? below.x : Math.max(moving.x, below.x);
      const overlapRight = perfect ? below.x + below.w : Math.min(moving.x + moving.w, below.x + below.w);
      const overlap = overlapRight - overlapLeft;

      if (overlap <= 5) { failDrop(); return; }
      if (!perfect) makeOffcut(moving, below, overlapLeft, overlapRight);

      state.perfect = perfect ? state.perfect + 1 : 0;
      const block = { x: overlapLeft, y: moving.y, w: overlap, h: moving.h, color: state.blocks.length };
      state.blocks.push(block);
      const overdrive = perfect && state.perfect > 0 && state.perfect % 5 === 0;
      let points = 1 + (state.perfect >= 3 ? 1 : 0);
      if (overdrive) points += 3;
      if (powered) points += 2;
      api.addScore(points);
      api.impact({ x: block.x + block.w / 2, y: block.y + block.h / 2, color: perfect || powered ? api.colors.moss : api.colors.white, strength: overdrive ? 1.8 : powered ? 1.5 : perfect ? 1.12 : .58, freeze: overdrive ? .032 : powered ? .024 : perfect ? .018 : .006 });
      api.beep(perfect ? 620 + Math.min(180, state.perfect * 18) : 340 + api.getScore() * 9, .038);
      state.landingPulse = 1;
      state.shake = perfect ? .32 : .18;
      state.callout = powered ? { text: `WIDE BOOST +${points}`, color: api.colors.moss, life: 1 } : perfect ? { text: overdrive ? `OVERDRIVE +${points}` : state.perfect >= 3 ? `PERFECT ×${state.perfect}` : "PERFECT", color: api.colors.moss, life: 1 } : { text: `+${points}`, color: api.colors.white, life: .75 };

      if (block.y < 145) {
        state.blocks.forEach((item) => { item.y += 35; });
        state.offcuts.forEach((item) => { item.y += 35; });
      }
      state.speed = Math.min(440, 174 + state.blocks.length * 14);
      const nextWidth = Math.min(310, Math.max(22, overlap + (powered ? 48 : 0)));
      state.moving = { x: moving.dir > 0 ? 18 : 702 - nextWidth, y: block.y - 35, w: nextWidth, h: 28, dir: -moving.dir, power: Math.random() < .22 };
    }

    return {
      start() {
        state = {
          blocks: [{ x: 205, y: 350, w: 310, h: 29, color: 0 }],
          moving: { x: 22, y: 315, w: 250, h: 28, dir: 1, power: true },
          speed: 174,
          perfect: 0,
          offcuts: [],
          failed: false,
          failTimer: 0,
          lock: 0,
          shake: 0,
          landingPulse: 0,
          callout: { text: "", color: api.colors.white, life: 0 },
          dust: Array.from({ length: 24 }, (_, i) => ({ x: 18 + Math.random() * 684, y: 68 + Math.random() * 250, size: i % 4 === 0 ? 4 : 2, alpha: .08 + Math.random() * .1, color: palette[i % palette.length] })),
          skyline: Array.from({ length: 14 }, (_, i) => ({ x: i * 54 - 4, w: 32 + (i % 3) * 7, h: 24 + (i * 17 % 62), color: i % 2 ? "#17372e" : "#193c32" })),
        };
      },
      frame(dt) {
        state.lock = Math.max(0, state.lock - dt);
        state.shake = Math.max(0, state.shake - dt * 4.5);
        state.landingPulse = Math.max(0, state.landingPulse - dt * 2.8);
        state.callout.life = Math.max(0, state.callout.life - dt * 1.6);
        state.offcuts.forEach((piece) => { piece.vy += 390 * dt; piece.x += piece.vx * dt; piece.y += piece.vy * dt; piece.rotation += piece.spin * dt; });
        state.offcuts = state.offcuts.filter((piece) => piece.y < 470);

        const moving = state.moving;
        if (state.failed) {
          moving.vy += 430 * dt;
          moving.x += moving.vx * dt;
          moving.y += moving.vy * dt;
          moving.rotation += moving.dir * 2.4 * dt;
          state.failTimer -= dt;
          draw();
          if (state.failTimer <= 0) api.finish("Missed the tower");
          return;
        }

        moving.x += state.speed * moving.dir * dt;
        if (moving.x <= 18) { moving.x = 18; moving.dir = 1; }
        if (moving.x + moving.w >= 702) { moving.x = 702 - moving.w; moving.dir = -1; }
        draw();
      },
      pointer() { drop(); },
      key(event) { if (event.code === "Space") { event.preventDefault(); drop(); } },
    };
  },
});
