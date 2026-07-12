export default function Home() {
  return (
    <main className="site-shell">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <section className="arcade-frame" aria-label="VibeTiming arcade by Zinx">
        <iframe
          src="/arcade.html"
          title="VibeTiming by Zinx — tiny games while your code runs"
          allow="autoplay"
        />
      </section>
      <p className="site-credit">VibeTiming by Zinx · Open arcade · Local scores</p>
    </main>
  );
}
