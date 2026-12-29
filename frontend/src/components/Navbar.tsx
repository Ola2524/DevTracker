"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Navbar - sticky top navigation for the DevTrack landing page.
 *
 * Structure adapted from the reference navbar (sticky header, desktop links
 * row, animated hamburger, mobile dropdown overlay, body scroll lock) using
 * only this repository's own DevTrack CSS-variable tokens.
 */
export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);
  const router = useRouter();

  // Check for an access token on mount to decide which actions to show.
  useEffect(() => {
    setIsAuthed(Boolean(localStorage.getItem("accessToken")));
  }, []);

  function handleLogout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setIsAuthed(false);
    router.push("/login");
  }

  // Lock body scroll while the mobile menu is open (same as the reference).
  useEffect(() => {
    if (isMenuOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-background)]/90 backdrop-blur-md">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3">
          {/* Logo */}
          <Link
            href="/"
            aria-label="DevTrack home"
            className="flex items-center gap-2 text-lg font-semibold text-[var(--color-text-primary)]"
            onClick={closeMenu}
          >
            <svg
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="navbar-logo-grad" x1="0" y1="0" x2="32" y2="32">
                  <stop stopColor="#4c8dff" />
                  <stop offset="1" stopColor="#2dd4bf" />
                </linearGradient>
              </defs>
              <rect width="32" height="32" rx="8" fill="url(#navbar-logo-grad)" />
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
            DevTrack
          </Link>

          {/* Desktop actions */}
          <div className="hidden items-center gap-2 sm:flex">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] transition-colors duration-200 hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-[var(--color-primary-dark)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
            >
              Get Started
            </Link>
          </div>

          {/* Hamburger (mobile only) */}
          <button
            type="button"
            className="relative flex size-10 items-center justify-center text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)] sm:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Open main menu"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <span className="sr-only">Open main menu</span>
            <div className="relative block h-4 w-[18px]">
              <span
                aria-hidden="true"
                className={`absolute left-0 block h-0.5 w-full rounded-full bg-current transition duration-300 ease-in-out ${
                  isMenuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 top-1/2 block h-0.5 w-full -translate-y-1/2 rounded-full bg-current transition duration-300 ease-in-out ${
                  isMenuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 block h-0.5 w-full rounded-full bg-current transition duration-300 ease-in-out ${
                  isMenuOpen ? "bottom-1/2 translate-y-1/2 -rotate-45" : "bottom-0"
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile dropdown overlay */}
      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-full border-b border-[var(--color-border)] bg-[var(--color-background)] shadow-lg transition-all duration-300 ease-in-out sm:hidden ${
          isMenuOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <nav className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-4 sm:px-6" aria-label="Mobile">
          {isAuthed ? (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-center text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
                onClick={closeMenu}
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-[var(--color-primary)] px-4 py-3 text-center text-sm font-medium text-white shadow-sm transition-colors hover:bg-[var(--color-primary-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
                onClick={closeMenu}
              >
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
