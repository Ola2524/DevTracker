import Link from "next/link";
import type { ComponentProps } from "react";

function MapIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14.1 6 9.9 4 4 6.5v13L9.9 17l4.2 2 5.9-2.5v-13L14.1 6Z" />
      <path d="M9.9 4v13M14.1 6v13" />
    </svg>
  );
}

function NewspaperIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0V9" />
      <path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z" />
    </svg>
  );
}

function LineChartIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 3v18h18" />
      <path d="m7 14 4-4 3 3 5-6" />
    </svg>
  );
}

function ArrowRightIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const FEATURES = [
  {
    icon: MapIcon,
    title: "Personalized Roadmaps",
    description:
      "A learning path built from your current skills and the roles you're aiming for — always pointing at the next step.",
  },
  {
    icon: NewspaperIcon,
    title: "Daily Feed",
    description:
      "A curated stream of the tutorials, releases and discussions that matter for your roadmap, refreshed every day.",
  },
  {
    icon: LineChartIcon,
    title: "Market Insights",
    description:
      "Real job-market data on which skills are in demand, so your study time goes where it actually pays off.",
  },
] as const;

export default function Home() {
  return (
    <div className="flex flex-col flex-1 bg-zinc-50 font-sans text-zinc-950 dark:bg-black dark:text-zinc-50">
      <main className="flex-1">
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-gradient-to-b from-zinc-50 to-zinc-100/60 dark:from-black dark:to-zinc-900/40">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(45%_40%_at_50%_35%,rgba(76,141,255,0.12),transparent_70%)]"
          />
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-16 lg:px-8 lg:py-32">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                DevTrack: know what to learn next.{" "}
                <span className="bg-gradient-to-r from-[#4c8dff] to-[#2dd4bf] bg-clip-text text-transparent">
                  Reach senior, faster.
                </span>
              </h1>
              <p className="mt-6 text-lg text-zinc-600 dark:text-zinc-400 sm:text-xl">
                Real job-market data turned into a personalized learning
                roadmap — so every study hour moves the needle.
              </p>
              <div className="mt-10">
                <Link
                  href="/about"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-base font-medium text-background transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:hover:bg-zinc-200"
                >
                  Learn more <ArrowRightIcon className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="py-12 sm:py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2
                id="about-heading"
                className="text-2xl font-bold tracking-tight sm:text-3xl"
              >
                About DevTrack
              </h2>
              <p className="mt-6 text-base leading-7 text-zinc-600 dark:text-zinc-400">
                DevTrack turns real job-market data into a personalized learning
                roadmap — so you always know the next skill that actually moves
                the needle toward senior.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <article
                  key={title}
                  className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#4c8dff]/10 text-[#4c8dff] dark:bg-[#4c8dff]/15">
                    <Icon className="h-6 w-6" aria-hidden />
                  </div>
                  <h3 className="text-lg font-semibold leading-none tracking-tight">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-8 dark:border-zinc-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-zinc-600 dark:text-zinc-400 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} DevTrack</p>
          <nav aria-label="Footer">
            <Link
              href="/about"
              className="font-medium text-zinc-950 underline-offset-4 transition-colors hover:text-[#4c8dff] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:text-zinc-50 dark:hover:text-[#2dd4bf]"
            >
              About DevTrack
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
