export default function AboutPage() {
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-6 py-24">
        <div className="inline-flex items-center rounded-full border border-black/[.08] px-4 py-1 text-xs font-medium text-foreground dark:border-white/[.145]">
          About DevTrack
        </div>

        <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Know what to learn next.{" "}
          <span className="bg-gradient-to-r from-[#4c8dff] to-[#2dd4bf] bg-clip-text text-transparent">
            Reach senior, faster.
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg">
          DevTrack turns real job-market data into a personalized learning
          roadmap — so you always know the next skill that actually moves the
          needle toward senior.
        </p>
      </div>
    </section>
  );
}
