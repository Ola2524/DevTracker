"use client";

import type { ReactNode } from "react";

interface Feature {
  title: string;
  description: string;
  icon: ReactNode;
}

const FEATURES: Feature[] = [
  {
    title: "Market-Aligned Roadmaps",
    description:
      "Learning paths built from real job postings and salary data, so every step you take moves you toward roles the market actually hires for.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden
      >
        <path d="M3 3v16a2 2 0 0 0 2 2h16" />
        <path d="M7 14l4-4 3 3 5-6" />
      </svg>
    ),
  },
  {
    title: "Gamified Daily Learning",
    description:
      "Bite-sized daily tasks, XP, streaks, and achievements that turn consistent learning into a habit you actually keep.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden
      >
        <path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H13L13 2z" />
      </svg>
    ),
  },
  {
    title: "Skill Gap Analysis",
    description:
      "See exactly where you stand versus senior roles, with a clear picture of which skills to build next.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
      </svg>
    ),
  },
];

export default function Features() {
  return (
    <section aria-labelledby="features-heading" className="py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <h2
            id="features-heading"
            className="text-3xl font-extrabold tracking-tight text-[var(--color-text-primary)] sm:text-4xl"
          >
            Everything you need to level up
          </h2>
          <p className="mt-4 text-lg leading-7 text-[var(--color-text-secondary)]">
            Stop guessing what to learn. DevTrack aligns your growth with what
            the market actually rewards.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 transition-colors duration-200 hover:border-[var(--color-primary)]/40"
            >
              <div
                aria-hidden
                className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
              >
                {feature.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold leading-tight tracking-tight text-[var(--color-text-primary)]">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
