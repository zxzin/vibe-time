window.VIBE_GAMES.push({
  id: "replace-me",
  name: "Replace Me",
  description: "One short sentence that explains the game.",
  shortControl: "Click",
  kicker: "A short round label",
  instruction: "One action and one goal",
  panel: "Explain the complete game in one short sentence.",
  hint: "Click",
  glyph: "■",
  accent: "#4f87c7",
  cardArt: "",
  create(api) {
    let time = 30;
    return {
      start() { time = 30; },
      frame(dt) {
        time -= dt;
        api.clear("#213c31");
        api.text(`${Math.max(0, Math.ceil(time))} SEC`, 24, 35, 15, "#c9d8d1");
        if (time <= 0) api.finish("Time's up");
      },
      pointer() { api.addScore(1); },
    };
  },
});
