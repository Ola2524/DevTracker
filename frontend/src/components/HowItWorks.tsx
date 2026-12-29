"use client";

import type { ReactNode } from "react";

interface Step {
  number: number;
  title: string;
  description: string;
  icon: ReactNode;
}

const STEPS: Step[] = [
  {
    number: 1,
    title: "Take the Assessment",
    description:
      "Answer a short set of questions about your current skills and experience.",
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
  {
    number: 2,
    title: "Build Your Roadmap",
    description:
      "Get a personalized learning path matched to real market demand.",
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
        <path d="M20 6 9 17l-5-5" />
      </svg>
    ),
  },
  {
    number: 3,
    title: "Learn Daily, Track Progress",
    description:
      "Work through daily tasks and watch your coverage of market skills grow.",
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
        <path d="M12 2c1 4-4 6-4 11a4 4 0 0 0 8 0c0-2-1-3-1-3s3 1 3 4a6 6 0 0 1-12 0C6 8 11 6 12 2z" />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-t border-[var(--color-border)] py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <h2
            id="how-it-works-heading"
            className="text-3xl font-extrabold tracking-tight text-[var(--color-text-primary)] sm:text-4xl"
          >
            How it works
          </h2>
          <p className="mt-4 text-lg leading-7 text-[var(--color-text-secondary)]">
            Three steps from where you are today to a clear, market-driven path
            forward.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="relative rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
            >
              <div className="flex items-center justify-between">
                <div
                  aria-hidden
                  className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--color-accent)]/10 text-[var(--color-accent-dark)]"
                >
                  {step.icon}
                </div>
                <span
                  aria-hidden
                  className="text-3xl font-extrabold tabular-nums text-[var(--color-text-tertiary)]"
                >
                  {step.number}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold leading-tight tracking-tight text-[var(--color-text-primary)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
