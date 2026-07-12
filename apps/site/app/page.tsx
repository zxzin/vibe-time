export default function Home() {
  return (
    <main className="site-shell">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <section className="arcade-frame" aria-label="Vibe Time arcade by Zinx">
        <iframe
          src="/arcade.html"
          title="Vibe Time by Zinx — tiny games while your code runs"
          allow="autoplay"
        />
      </section>
      <p className="site-credit">Vibe Time by Zinx · Open arcade · Local scores</p>
    </main>
  );
}
