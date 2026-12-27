import Image from "next/image";

import MarketSkills from "@/components/MarketSkills";

const LogoMark = () => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" aria-hidden="true">
    <defs>
      <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32">
        <stop stopColor="var(--foreground)" />
        <stop offset="1" stopColor="var(--foreground)" stopOpacity="0.7" />
      </linearGradient>
    </defs>
    <rect width="32" height="32" rx="8" fill="url(#logo-grad)" />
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
);

const SparkleIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .962 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.962 0z" />
    <path d="M20 3v4" />
    <path d="M22 5h-4" />
    <path d="M4 17v2" />
    <path d="M5 18H3" />
  </svg>
);

const TrendIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const BoltIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const TargetIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

const CheckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
);

const FlameIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);

const FEATURES = [
  {
    title: "Market-Aligned Roadmaps",
    description:
      "Learning paths built from real job postings and salary data, so you always study what the market actually pays for — not what was trendy five years ago. Every skill on your roadmap is ranked by current demand, and the roadmap recomputes when the market shifts.",
    icon: <TrendIcon />,
    iconClass: "bg-black/[.06] text-foreground dark:bg-white/[.08] dark:text-zinc-50",
  },
  {
    title: "Gamified Daily Learning",
    description:
      "Bite-sized daily tasks, XP, streaks, and achievements keep you consistent and motivated.",
    icon: <BoltIcon />,
    iconClass: "bg-black/[.06] text-foreground dark:bg-white/[.08] dark:text-zinc-50",
  },
  {
    title: "Skill Gap Analysis",
    description:
      "See exactly where you stand versus senior roles, and get a prioritized plan that tells you which gap to close next.",
    icon: <TargetIcon />,
    iconClass: "bg-black/[.06] text-foreground dark:bg-white/[.08] dark:text-zinc-50",
  },
] as const;

const STEPS = [
  {
    title: "Take the Assessment",
    description:
      "A quick skill assessment maps your current level across the competencies that matter for your target role.",
    icon: <TargetIcon />,
  },
  {
    title: "Build Your Roadmap",
    description:
      "We generate a personalized, market-driven roadmap that prioritizes the highest-impact skills to learn next.",
    icon: <CheckIcon />,
  },
  {
    title: "Learn Daily, Track Progress",
    description:
      "Complete daily tasks, earn XP, keep your streak alive, and watch your skill gaps close week over week.",
    icon: <FlameIcon />,
  },
] as const;

const STATS = [
  { value: "142", label: "Tracked skills" },
  { value: "24h", label: "Market data refresh" },
  { value: "10 min", label: "Assessment time" },
  { value: "Free", label: "Forever" },
] as const;

const FOOTER_NAV = [
  {
    title: "Product",
    links: [
      { name: "Features", href: "/#features" },
      { name: "Roadmaps", href: "#" },
      { name: "Market Insights", href: "#" },
      { name: "Daily Feed", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About", href: "#" },
      { name: "Privacy", href: "#" },
      { name: "Terms", href: "#" },
      { name: "Contact", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { name: "Documentation", href: "#" },
      { name: "API Reference", href: "#" },
      { name: "Blog", href: "#" },
      { name: "Community", href: "#" },
    ],
  },
] as const;

const SOCIAL_LINKS = [
  {
    label: "X (Twitter)",
    href: "#",
    icon: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
        <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
      </svg>
    ),
  },
  {
    label: "GitHub",
    href: "#",
    icon: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "#",
    icon: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
] as const;

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-black">
      {/* ===== Navbar ===== */}
      <nav className="border-b border-black/[.08] bg-white dark:border-white/[.145] dark:bg-black">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground dark:text-zinc-50">
            <LogoMark />
            DevTrack
          </a>
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="rounded-md px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-black/[.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground dark:text-zinc-400 dark:hover:bg-white/[.08] dark:hover:text-zinc-50 dark:focus-visible:ring-foreground"
            >
              Log In
            </a>
            <a
              href="/"
              className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background shadow-sm transition-colors hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 dark:bg-foreground dark:text-background dark:hover:bg-[#ccc] dark:focus-visible:ring-foreground"
            >
              Get Started
            </a>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* ===== Hero ===== */}
        <section className="relative overflow-hidden bg-gradient-to-b from-white to-background dark:from-black dark:to-black">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(45%_40%_at_50%_0%,rgba(0,0,0,0.04),transparent)] dark:bg-[radial-gradient(45%_40%_at_50%_0%,rgba(255,255,255,0.05),transparent)]"
          />
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/[.08] bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-600 dark:border-white/[.145] dark:bg-background dark:text-zinc-400">
                <span className="text-foreground dark:text-zinc-50">
                  <SparkleIcon />
                </span>
                Market-driven learning roadmaps
              </div>
              <Image
                className="mx-auto mb-6 h-5 w-[100px] dark:invert"
                src="/next.svg"
                alt="Next.js logo"
                width={100}
                height={20}
                priority
              />
              <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl dark:text-zinc-50">
                Know what to learn next.{" "}
                <span className="text-foreground dark:text-zinc-50">Reach senior, faster.</span>
              </h1>
              <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
                DevTrack turns real job-market data into a personalized learning
                roadmap — so you always know the next skill that actually moves
                the needle toward senior.
              </p>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
                <a
                  href="/"
                  className="inline-flex h-12 w-full items-center justify-center rounded-md bg-foreground px-6 text-base font-medium text-background shadow-lg shadow-foreground/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 dark:bg-foreground dark:text-background dark:shadow-foreground/10 dark:hover:bg-[#ccc] dark:focus-visible:ring-foreground sm:w-auto"
                >
                  Get Started Free
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex h-12 w-full items-center justify-center rounded-md border border-black/[.08] bg-white px-6 text-base font-medium text-foreground transition-colors hover:bg-black/[.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:hover:bg-white/[.08] dark:focus-visible:ring-foreground sm:w-auto"
                >
                  See How It Works
                </a>
              </div>
              <p className="mt-6 text-sm text-foreground/60 dark:text-foreground/60">
                Free forever — no credit card required.
              </p>
              <p className="mx-auto mt-8 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                To get started, edit the{" "}
                <code className="rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/[.08]">
                  page.tsx
                </code>{" "}
                file. Looking for a starting point or more instructions? Head over to{" "}
                <a
                  href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
                  className="font-medium text-zinc-950 underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground dark:text-zinc-50 dark:focus-visible:ring-foreground"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Templates
                </a>{" "}
                or the{" "}
                <a
                  href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
                  className="font-medium text-zinc-950 underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground dark:text-zinc-50 dark:focus-visible:ring-foreground"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Learning
                </a>{" "}
                center.
              </p>
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:justify-center">
                <a
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 dark:bg-foreground dark:text-background dark:hover:bg-[#ccc] dark:focus-visible:ring-foreground sm:w-[158px]"
                  href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image
                    className="dark:invert h-[14px] w-4"
                    src="/vercel.svg"
                    alt="Vercel logomark"
                    width={16}
                    height={14}
                  />
                  Deploy Now
                </a>
                <a
                  className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 text-sm font-medium text-foreground transition-colors hover:border-transparent hover:bg-black/[.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 dark:border-white/[.145] dark:text-zinc-50 dark:hover:bg-[#1a1a1a] dark:focus-visible:ring-foreground sm:w-[158px]"
                  href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Documentation
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Features ===== */}
        <section id="features" className="py-12 sm:py-16 lg:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl dark:text-zinc-50">
                Everything you need to level up
              </h2>
              <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
                Stop guessing what to learn. DevTrack aligns your growth with
                what the market actually rewards.
              </p>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {FEATURES.map((feature) => (
                <article
                  key={feature.title}
                  className="rounded-xl border border-black/[.08] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-white/[.145] dark:bg-background"
                >
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-lg ${feature.iconClass}`}
                  >
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-foreground dark:text-zinc-50">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
            <MarketSkills />
          </div>
        </section>

        {/* ===== How It Works ===== */}
        <section
          id="how-it-works"
          className="border-t border-black/[.08] bg-white py-12 sm:py-16 lg:py-24 dark:border-white/[.145] dark:bg-black"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl dark:text-zinc-50">
                How it works
              </h2>
              <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
                Three steps from where you are today to a clear, market-driven
                path forward.
              </p>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {STEPS.map((step) => (
                <article
                  key={step.title}
                  className="rounded-xl border border-black/[.08] bg-zinc-50 p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-white/[.145] dark:bg-background"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-black/[.06] text-foreground dark:bg-white/[.08] dark:text-zinc-50">
                    {step.icon}
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-foreground dark:text-zinc-50">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Stats ===== */}
        <section
          id="stats"
          className="border-y border-black/[.08] bg-zinc-50 py-12 sm:py-16 dark:border-white/[.145] dark:bg-black"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <dl className="grid grid-cols-2 gap-8 text-center sm:grid-cols-4">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <dd className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
                    {stat.value}
                  </dd>
                  <dt className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ===== Closing CTA ===== */}
        <section className="bg-white py-12 sm:py-16 lg:py-24 dark:bg-black">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl dark:text-zinc-50">
                Ready to level up?
              </h2>
              <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
                Join thousands of developers turning real market data into a
                faster, clearer path to senior.
              </p>
              <div className="mt-10">
                <a
                  href="/"
                  className="inline-flex h-12 w-full items-center justify-center rounded-md bg-foreground px-6 text-base font-medium text-background shadow-lg shadow-foreground/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 dark:bg-foreground dark:text-background dark:shadow-foreground/10 dark:hover:bg-[#ccc] dark:focus-visible:ring-foreground sm:w-auto"
                >
                  Get Started Free
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ===== Footer ===== */}
      <footer className="border-t border-black/[.08] bg-white dark:border-white/[.145] dark:bg-black">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 py-12 sm:py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div>
              <a href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground dark:text-zinc-50">
                <LogoMark />
                DevTrack
              </a>
              <p className="mt-4 max-w-xs text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Market-driven learning roadmaps for developers.
              </p>
            </div>
            {FOOTER_NAV.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h3 className="text-sm font-semibold tracking-wide uppercase text-foreground dark:text-zinc-50">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-zinc-600 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground dark:text-zinc-400 dark:hover:text-zinc-50 dark:focus-visible:ring-foreground"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="flex flex-col items-center justify-between gap-4 border-t border-black/[.08] py-8 sm:flex-row dark:border-white/[.145]">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              © 2026 DevTrack. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex size-9 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-black/[.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground dark:text-zinc-400 dark:hover:bg-white/[.08] dark:hover:text-zinc-50 dark:focus-visible:ring-foreground"
                >
                  <social.icon />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
