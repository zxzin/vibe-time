window.VIBE_GAMES.push({
  id: "stack",
  name: "Stack Drop",
  description: "Line it up and drop. Miss the tower and it is over.",
  shortControl: "Click / Space",
  kicker: "One-button tower",
  instruction: "Line it up, then click or press Space",
  panel: "Drop each moving block. Perfect placements build a score combo.",
  hint: "Click / Space",
  glyph: "▰",
  accent: "#e89538",
  artClass: "stack-art",
  cardArt: '<i class="block"></i><i class="block"></i><i class="block"></i><i class="block"></i><i class="drop"></i>',
  create(api) {
    let state;

    function draw() {
      const { ctx, colors } = api;
      api.clear("#213c31");
      ctx.fillStyle = "rgba(255,255,255,.05)";
      for (let y = 40; y < 380; y += 35) ctx.fillRect(0, y, 720, 1);
      const palette = [colors.amber, "#f0b34d", "#d97b32", "#f2c96d"];
      state.blocks.forEach((b) => { api.roundRect(b.x, b.y, b.w, b.h, 3, palette[b.color % palette.length]); ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(b.x + 5, b.y + b.h - 5, Math.max(0, b.w - 10), 3); });
      const m = state.moving;
      api.roundRect(m.x, m.y, m.w, m.h, 3, colors.white);
      ctx.globalAlpha = .18; ctx.fillStyle = colors.amber; ctx.fillRect(m.x, m.y, m.w, m.h); ctx.globalAlpha = 1;
      const score = api.getScore();
      api.text(`${score} ${score === 1 ? "LEVEL" : "LEVELS"}`, 24, 35, 15, "#c9d8d1");
      if (state.perfect >= 2) api.text(`PERFECT ×${state.perfect}`, 696, 35, 15, colors.amber, "right");
    }

    function drop() {
      const below = state.blocks[state.blocks.length - 1];
      const m = state.moving;
      const nearPerfect = Math.abs(m.x - below.x) <= 6;
      const left = nearPerfect ? below.x : Math.max(m.x, below.x);
      const right = nearPerfect ? below.x + below.w : Math.min(m.x + m.w, below.x + below.w);
      const overlap = right - left;
      if (overlap <= 4) { api.finish("Missed the tower"); return; }
      state.perfect = nearPerfect ? state.perfect + 1 : 0;
      const block = { x: left, y: m.y, w: overlap, h: m.h, color: state.blocks.length };
      state.blocks.push(block);
      api.addScore(1 + (state.perfect >= 3 ? 1 : 0));
      api.beep(nearPerfect ? 560 : 340 + api.getScore() * 12, .035);
      if (block.y < 115) state.blocks.forEach((b) => { b.y += 30; });
      state.speed = Math.min(390, 180 + state.blocks.length * 13);
      state.moving = { x: m.dir > 0 ? 18 : 702 - overlap, y: block.y - 35, w: overlap, h: 29, dir: -m.dir };
    }

    return {
      start() { state = { blocks: [{ x: 210, y: 350, w: 300, h: 29, color: 0 }], moving: { x: 20, y: 315, w: 240, h: 29, dir: 1 }, speed: 180, perfect: 0 }; },
      frame(dt) {
        const m = state.moving;
        m.x += state.speed * m.dir * dt;
        if (m.x <= 18) { m.x = 18; m.dir = 1; }
        if (m.x + m.w >= 702) { m.x = 702 - m.w; m.dir = -1; }
        draw();
      },
      pointer() { drop(); },
      key(event) { if (event.code === "Space") { event.preventDefault(); drop(); } },
    };
  },
});
