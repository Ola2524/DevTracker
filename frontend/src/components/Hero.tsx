"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getMarketSkills, getMarketInsights } from "@/lib/api";
import type { MarketInsightsResponse, MarketSkillsResponse } from "@/types/api";

const DEFAULT_TRACK = "frontend";

export default function Hero() {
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
    <section
      className="relative min-h-[calc(100vh-80px)] overflow-hidden pt-24 pb-20"
      style={{ background: "var(--hero-bg)" }}
    >
      <div className="hero-glow" aria-hidden="true" />

      <div className="relative z-10 mx-auto grid w-full max-w-[1500px] gap-16 px-6 sm:px-10 lg:grid-cols-2 lg:items-center lg:px-14">
        {/* Left column */}
        <div>
          <p className="hero-eyebrow">AI Career Copilot for Developers</p>
          <h1 className="mt-5 text-5xl font-extrabold leading-[1.1] tracking-tight text-[var(--hero-text-primary)] sm:text-6xl lg:text-[5rem]">
            Level up your
            <br />
            dev career <span className="hero-heading-glow">smarter.</span>
            <span className="hero-cursor" aria-hidden="true" />
          </h1>
          <p className="mt-6 max-w-[640px] text-xl leading-[1.7] text-[var(--hero-text-secondary)]">
            Know exactly what to learn next, powered by{" "}
            <strong className="font-semibold text-[var(--hero-text-primary)]">
              live job data
            </strong>{" "}
            — so you reach senior faster.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/register"
              className="rounded-xl bg-[var(--hero-accent)] px-9 py-4 text-lg font-bold text-white transition-all hover:brightness-110"
              style={{ boxShadow: "0 10px 30px rgba(37, 99, 235, 0.45)" }}
            >
              Start your quest →
            </Link>
            <a
              href="#how-it-works"
              className="rounded-xl border border-[var(--hero-border)] bg-transparent px-9 py-4 text-lg font-semibold text-[var(--hero-text-primary)] transition-colors hover:bg-[var(--hero-pill-bg)]"
            >
              See how it works
            </a>
          </div>
          <p className="mt-4 font-mono text-sm text-[var(--hero-text-caption)]">
            Free · No credit card · Report in under 5 minutes
          </p>
          <div className="mt-12 flex items-center gap-3">
            <span className="hero-scroll-mouse" aria-hidden="true" />
            <span className="font-mono text-sm text-[var(--hero-text-caption)]">
              Scroll to see how it works
            </span>
          </div>
        </div>

        {/* Right column */}
        <div className="relative">
          {loading && (
            <div className="flex flex-col items-center gap-4 py-16">
              <div className="h-64 w-full animate-pulse rounded-2xl border border-[var(--hero-border)] bg-[var(--hero-card-bg)]" />
              <p className="font-mono text-sm text-[var(--hero-text-caption)]">
                Loading your report…
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="hero-card hero-card--job">
              <h2 className="text-lg font-semibold text-[var(--hero-text-primary)]">
                Could not load your report
              </h2>
              <p className="mt-2 text-sm text-[var(--hero-text-secondary)]">
                {error}
              </p>
              <button
                type="button"
                onClick={retry}
                className="mt-4 rounded-lg bg-[var(--hero-accent)] px-4 py-2 text-sm font-semibold text-white"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && topSkills.length === 0 && (
            <div className="hero-card hero-card--job">
              <p className="text-center text-sm text-[var(--hero-text-secondary)]">
                No market data yet — your report will appear once skills are
                collected.
              </p>
            </div>
          )}

          {!loading && !error && topSkills.length > 0 && (
            <>
              <span className="hero-pill absolute -top-5 left-2 z-20">
                ✨ 3 new job matches
              </span>
              <span className="hero-pill absolute -top-2 right-2 z-20">
                🧠 Learn next: {topSkills[0]?.skillName ?? "Docker"}
              </span>

              <div className="hero-card hero-card--report relative z-10">
                <p className="hero-eyebrow text-[0.8125rem]">
                  Your Report · Example
                </p>
                <div className="mt-5 flex items-center gap-5">
                  <div className="hero-hexagon" aria-hidden="true">
                    <span className="hero-hexagon-rank">MID</span>
                    <span className="hero-hexagon-label">Rank</span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-[var(--hero-text-primary)]">
                      Mid-level Backend
                    </h2>
                    <p className="mt-1 text-[0.9375rem] text-[var(--hero-text-secondary)]">
                      Your level, from your CV
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {topSkills.slice(0, 3).map((skill, index) => {
                    const variant = skill.inUserRoadmap
                      ? "hero-chip hero-chip--ok"
                      : index === 2
                        ? "hero-chip hero-chip--warn"
                        : "hero-chip hero-chip--miss";
                    const prefix = skill.inUserRoadmap
                      ? "✓ "
                      : index === 2
                        ? "⚠ "
                        : "✕ ";
                    const suffix = !skill.inUserRoadmap && index === 2 ? " 3/6" : "";
                    return (
                      <span key={skill.skillName} className={variant}>
                        {prefix}
                        {skill.skillName}
                        {suffix}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="hero-card hero-card--job relative z-10 mt-16">
                <p className="hero-eyebrow text-[0.8125rem]">
                  Best Job For You
                </p>
                <div className="mt-5 flex items-center gap-5">
                  <div className="relative h-16 w-16">
                    <svg
                      className="hero-ring"
                      viewBox="0 0 64 64"
                      aria-hidden="true"
                    >
                      <circle className="hero-ring-track" cx="32" cy="32" r="26" />
                      <circle className="hero-ring-fill" cx="32" cy="32" r="26" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[var(--hero-text-primary)]">
                      91%
                    </span>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[var(--hero-text-primary)]">
                      Backend Engineer
                    </h2>
                    <p className="mt-1 text-sm text-[var(--hero-text-secondary)]">
                      91% match · Acme Corp
                    </p>
                  </div>
                </div>
              </div>

              <span className="hero-pill absolute -bottom-5 left-4 z-20">
                ⚡ Profile 85% complete
              </span>
              <p className="mt-6 text-right text-sm text-[var(--hero-text-caption)]">
                Example data for illustration.
              </p>
            </>
          )}
        </div>
      </div>

      <div className="hero-dots" aria-hidden="true">
        <span className="hero-dot hero-dot--active" />
        <span className="hero-dot" />
        <span className="hero-dot" />
        <span className="hero-dot" />
        <span className="hero-dot" />
      </div>
    </section>
  );
}
