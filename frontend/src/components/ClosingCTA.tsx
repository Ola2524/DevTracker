"use client";

import Link from "next/link";

/**
 * ClosingCTA - full-width closing call-to-action section for the home page.
 *
 * One primary action ("Get Started Free"), centered text, generous section
 * padding, and the same button treatment as the hero CTA in page.tsx.
 */
export default function ClosingCTA() {
  return (
    <section className="w-full py-16 sm:py-20">
      <div className="mx-auto w-full max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-extrabold tracking-tight text-[var(--color-text-primary)] sm:text-4xl">
          Ready to level up?
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[var(--color-text-secondary)]">
          Join thousands of developers turning real market data into a faster,
          clearer path to senior.
        </p>
        <div className="mt-8">
          <Link
            href="/register"
            className="inline-flex items-center justify-center rounded-lg bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-[var(--color-primary-dark)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
          >
            Get Started Free
          </Link>
        </div>
      </div>
    </section>
  );
}
