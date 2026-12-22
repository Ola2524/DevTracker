"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(email, password, name.trim() || undefined);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <div className="w-full max-w-md rounded-lg border border-black/[.08] bg-white p-8 dark:border-white/[.145] dark:bg-black">
        <h1 className="text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Start tracking your learning journey today.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-8 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="name"
              className="block text-sm font-medium text-black dark:text-zinc-50"
            >
              Name <span className="text-zinc-400">(optional)</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 w-full rounded-full border border-black/[.08] bg-white px-5 text-base text-black outline-none transition-colors placeholder:text-zinc-400 focus-visible:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:placeholder:text-zinc-600 dark:focus-visible:border-white/40"
              placeholder="Ada Lovelace"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-black dark:text-zinc-50"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 w-full rounded-full border border-black/[.08] bg-white px-5 text-base text-black outline-none transition-colors placeholder:text-zinc-400 focus-visible:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:placeholder:text-zinc-600 dark:focus-visible:border-white/40"
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-black dark:text-zinc-50"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 w-full rounded-full border border-black/[.08] bg-white px-5 text-base text-black outline-none transition-colors placeholder:text-zinc-400 focus-visible:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:placeholder:text-zinc-600 dark:focus-visible:border-white/40"
              placeholder="At least 8 characters"
            />
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Must be at least 8 characters.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-black/[.08] bg-black/[.04] px-4 py-3 text-sm text-black dark:border-white/[.145] dark:bg-white/[.06] dark:text-zinc-50"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center rounded-full bg-foreground px-5 text-base font-medium text-background transition-colors hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 disabled:opacity-60 dark:hover:bg-[#ccc] dark:focus-visible:ring-white/40"
          >
            {submitting ? "Creating account…" : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-black underline-offset-4 hover:underline dark:text-zinc-50"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
