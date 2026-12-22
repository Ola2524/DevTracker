"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-zinc-50 dark:bg-black">
        <div
          role="status"
          aria-label="Loading"
          className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-400 border-t-black dark:border-zinc-600 dark:border-t-zinc-50"
        />
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4 dark:bg-black">
        <div className="flex flex-col items-center gap-6 text-center">
          <h1 className="text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Welcome back to DevTrack
          </h1>
          <Link
            href="/dashboard"
            className="flex h-12 w-full items-center justify-center rounded-full bg-foreground px-5 text-base font-medium text-background transition-colors hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:hover:bg-[#ccc] dark:focus-visible:ring-white/40 sm:w-auto"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <header className="border-b border-black/[.08] dark:border-white/[.145]">
        <nav className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-black dark:text-zinc-50"
          >
            <span
              aria-hidden
              className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-sm font-extrabold text-background"
            >
              D
            </span>
            DevTrack
          </Link>
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:text-zinc-400 dark:hover:text-zinc-50 dark:focus-visible:ring-white/40"
          >
            Login
          </Link>
        </nav>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <section className="w-full max-w-3xl rounded-2xl border border-black/[.08] bg-gradient-to-br from-black/[.04] via-white to-black/[.02] p-8 text-center shadow-sm dark:border-white/[.145] dark:from-white/[.06] dark:via-black dark:to-white/[.03] sm:p-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-black dark:text-zinc-50 sm:text-5xl">
            Track your learning journey with{" "}
            <span className="bg-gradient-to-r from-zinc-950 to-zinc-500 bg-clip-text text-transparent dark:from-zinc-50 dark:to-zinc-400">
              DevTrack
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg">
            Follow structured roadmaps, log your progress and see how far
            you&apos;ve come — all in one place.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="flex h-12 w-full items-center justify-center rounded-full bg-foreground px-8 text-base font-medium text-background transition-colors hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:hover:bg-[#ccc] dark:focus-visible:ring-white/40 sm:w-auto"
            >
              Get started — it&apos;s free
            </Link>
            <Link
              href="/login"
              className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-8 text-base font-medium text-black transition-colors hover:bg-black/[.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:border-white/[.145] dark:text-zinc-50 dark:hover:bg-[#1a1a1a] dark:focus-visible:ring-white/40 sm:w-auto"
            >
              Login
            </Link>
          </div>
        </section>
      </main>

      <section className="border-t border-black/[.08] bg-white py-12 dark:border-white/[.145] dark:bg-black sm:py-16">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-black dark:text-zinc-50 sm:text-3xl">
            Everything you need to keep learning
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            <div className="rounded-xl border border-black/[.08] bg-zinc-50 p-6 dark:border-white/[.145] dark:bg-white/[.03]">
              <div
                aria-hidden
                className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-background"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M3 6h18M3 12h12M3 18h6" />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-black dark:text-zinc-50">
                Structured roadmaps
              </h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Follow curated, step-by-step paths instead of guessing what to
                learn next.
              </p>
            </div>
            <div className="rounded-xl border border-black/[.08] bg-zinc-50 p-6 dark:border-white/[.145] dark:bg-white/[.03]">
              <div
                aria-hidden
                className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-background"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-black dark:text-zinc-50">
                Log your progress
              </h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Check off topics as you go and keep a record of every session.
              </p>
            </div>
            <div className="rounded-xl border border-black/[.08] bg-zinc-50 p-6 dark:border-white/[.145] dark:bg-white/[.03]">
              <div
                aria-hidden
                className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-background"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M3 3v18h18M7 15l4-4 3 3 5-6" />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-black dark:text-zinc-50">
                See how far you&apos;ve come
              </h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Watch your completion grow over time and stay motivated.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-black/[.08] dark:border-white/[.145]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-6 text-sm text-zinc-600 dark:text-zinc-400 sm:px-6">
          <p>© {new Date().getFullYear()} DevTrack</p>
          <Link
            href="/login"
            className="transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:hover:text-zinc-50 dark:focus-visible:ring-white/40"
          >
            Login
          </Link>
        </div>
      </footer>
    </div>
  );
}
