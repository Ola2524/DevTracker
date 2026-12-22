export default function Hero() {
  return (
    <section id="hero" className="hero-gradient-bg relative isolate overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:py-40">
        <div className="mx-auto mb-8 flex w-fit items-center gap-2 rounded-full border border-brand-primary/30 bg-brand-primary/10 px-4 py-1.5 text-sm font-medium text-brand-primary">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path
              d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z"
              fill="currentColor"
            />
          </svg>
          Developer Skill Tracking
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Level up your
              <br />
              <span className="hero-gradient-text"> developer career</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              DevTrack turns your learning into a game. Earn XP, build roadmaps, keep your
              streak alive, and watch your skills grow — one daily feed at a time.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <a
                href="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-primary px-7 text-base font-semibold text-white shadow-lg shadow-brand-primary/25 transition-colors hover:bg-brand-primary/90"
              >
                Start Tracking
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path
                    d="M5 12h14M12 5l7 7-7 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <a
                href="/assessment"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-7 text-base font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                Take the Assessment
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="hero-gradient-border relative rounded-2xl bg-white p-6 shadow-2xl shadow-brand-primary/10 dark:bg-zinc-900">
              <div className="mb-4 flex items-center justify-between">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <defs>
                    <linearGradient id="hero-logo-grad" x1="0" y1="0" x2="32" y2="32">
                      <stop stopColor="#4c8dff" />
                      <stop offset="1" stopColor="#2dd4bf" />
                    </linearGradient>
                  </defs>
                  <rect width="32" height="32" rx="8" fill="url(#hero-logo-grad)" />
                  <path
                    d="M8 23L14 17L18 21L24 9"
                    stroke="#fff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="8" cy="23" r="2.5" fill="#fff" />
                  <circle cx="24" cy="9" r="2.5" fill="#fff" />
                </svg>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path
                      d="M12 2C12 2 5 8.5 5 14a7 7 0 0 0 14 0c0-2-1-4-2.5-5.5C15 10 14 11 13 11c0-3-1-7-1-9Z"
                      fill="currentColor"
                    />
                  </svg>
                  7-day streak
                </span>
              </div>

              <div className="mb-4">
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Level 12 — Mid Backend
                  </span>
                  <span className="font-semibold text-brand-primary">6,240 / 8,000 XP</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className="h-full w-[78%] rounded-full"
                    style={{ background: "var(--brand-gradient)" }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-zinc-50 p-3 text-center dark:bg-zinc-800/60">
                  <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">142</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Articles</p>
                </div>
                <div className="rounded-xl bg-zinc-50 p-3 text-center dark:bg-zinc-800/60">
                  <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">38</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Quizzes</p>
                </div>
                <div className="rounded-xl bg-zinc-50 p-3 text-center dark:bg-zinc-800/60">
                  <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">12</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Exercises</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
