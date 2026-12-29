"use client";

import { useEffect, useState } from "react";
import { getMarketSkills, getMarketInsights } from "@/lib/api";
import type { MarketInsightsResponse, MarketSkillsResponse } from "@/types/api";
import Navbar from "@/components/Navbar";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import ClosingCTA from "@/components/ClosingCTA";
import Footer from "@/components/Footer";

const DEFAULT_TRACK = "frontend";

export default function Home() {
  const [skills, setSkills] = useState<MarketSkillsResponse | null>(null);
  const [insights, setInsights] = useState<MarketInsightsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [skillsRes, insightsRes] = await Promise.all([
          getMarketSkills(DEFAULT_TRACK),
          getMarketInsights(DEFAULT_TRACK),
        ]);
        if (cancelled) return;
        setSkills(skillsRes);
        setInsights(insightsRes);
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const topSkills = insights?.topSkills ?? skills?.skills ?? [];
  const missing = insights?.missingFromRoadmap ?? [];
  const coverage = insights?.roadmapCoverage;

  function retry() {
    setLoading(true);
    setError(null);
    Promise.all([
      getMarketSkills(DEFAULT_TRACK),
      getMarketInsights(DEFAULT_TRACK),
    ])
      .then(([s, i]) => {
        setSkills(s);
        setInsights(i);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : String(err)),
      )
      .finally(() => setLoading(false));
  }

  const coveragePct =
    coverage != null
      ? Number(coverage) <= 1
        ? `${Math.round(Number(coverage) * 100)}%`
        : `${Math.round(Number(coverage))}%`
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-background)] font-sans">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Hero */}
        <section className="mb-12">
          <p className="text-sm font-medium uppercase tracking-wide text-[var(--color-text-tertiary)]">
            DevTrack
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)] sm:text-5xl">
            Market skills for{" "}
            <span className="text-gradient">{DEFAULT_TRACK}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-7 text-[var(--color-text-secondary)]">
            Live demand data for the skills employers are hiring for, and how
            your roadmap covers them.
          </p>
          <div className="mt-8">
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-[var(--color-primary-dark)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
            >
              Get started
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
          </div>
        </section>

        <div id="features">
          <Features />
        </div>
        <HowItWorks />

        {loading && (
          <section aria-busy="true" aria-label="Loading market data">
            <div className="grid gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                />
              ))}
            </div>
            <div className="mt-8 space-y-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]"
                />
              ))}
            </div>
          </section>
        )}

        {!loading && error && (
          <section
            role="alert"
            className="rounded-xl border border-[var(--color-warning)] bg-[var(--color-surface)] p-6"
          >
            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
              Could not load market data
            </h2>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              {error}. Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-dark)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
            >
              Retry
            </button>
          </section>
        )}

        {!loading && !error && topSkills.length === 0 && (
          <section className="flex flex-col items-center gap-3 py-16 text-center">
            <div
              aria-hidden
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface)]"
            >
              <span className="text-xl">📊</span>
            </div>
            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
              No market data yet
            </h2>
            <p className="max-w-sm text-sm text-[var(--color-text-secondary)]">
              There are no skills recorded for the {DEFAULT_TRACK} track yet.
              Market data will appear here once it is collected.
            </p>
          </section>
        )}

        {!loading && !error && topSkills.length > 0 && (
          <>
            {coveragePct && (
              <section
                aria-label="Roadmap coverage"
                className="mb-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
              >
                <p className="text-sm font-medium text-[var(--color-text-secondary)]">
                  Roadmap coverage
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
                  {coveragePct}
                </p>
                <p className="mt-2 text-sm text-[var(--color-text-tertiary)]">
                  Share of top market skills present in your roadmap.
                </p>
              </section>
            )}

            <section aria-labelledby="top-skills-heading">
              <h2
                id="top-skills-heading"
                className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]"
              >
                Top skills in demand
              </h2>
              <ul className="mt-6 divide-y divide-[var(--color-border)] overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                {topSkills.map((skill) => (
                  <li
                    key={skill.skillName}
                    className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-[var(--color-border)]/40 sm:px-6"
                  >
                    <span className="min-w-0 truncate text-sm font-medium text-[var(--color-text-primary)]">
                      {skill.skillName}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      {skill.inUserRoadmap ? (
                        <span className="rounded-full border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--color-accent-dark)]">
                          In roadmap
                        </span>
                      ) : (
                        <span className="rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-text-tertiary)]">
                          Missing
                        </span>
                      )}
                      <span className="text-xs tabular-nums text-[var(--color-text-tertiary)]">
                        #{skill.demandRank}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {missing.length > 0 && (
              <section aria-labelledby="missing-heading" className="mt-12">
                <h2
                  id="missing-heading"
                  className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]"
                >
                  Missing from your roadmap
                </h2>
                <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                  High-demand skills worth adding next.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {missing.map((skill) => (
                    <span
                      key={skill.skillName}
                      className="rounded-full border border-[var(--color-warning)]/30 bg-[var(--color-warning)]/10 px-3 py-1 text-sm font-medium text-[var(--color-text-primary)]"
                    >
                      {skill.skillName}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {skills?.isStale && (
              <p className="mt-10 text-xs text-[var(--color-text-tertiary)]">
                Data last updated {skills.lastUpdated} and may be out of date.
              </p>
            )}
          </>
        )}
      </main>
      <ClosingCTA />
      <Footer />
    </div>
  );
}
