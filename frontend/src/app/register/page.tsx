"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { registerUser } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await registerUser(email, password, name || undefined);
      localStorage.setItem("accessToken", res.accessToken);
      localStorage.setItem("refreshToken", res.refreshToken);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-[var(--hero-bg)] text-[var(--hero-text-primary)]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-[var(--hero-border)] bg-[var(--hero-card-bg,rgba(13,21,38,0.9))] p-8 shadow-lg">
          <h1 className="text-2xl font-bold mb-6">Create your account</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1">
                Name <span className="text-[var(--hero-text-caption)]">(optional)</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[var(--hero-border)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--hero-accent)]"
                placeholder="Ada Lovelace"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[var(--hero-border)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--hero-accent)]"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[var(--hero-border)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--hero-accent)]"
                placeholder="••••••••"
              />
              <p className="mt-1 text-xs text-[var(--hero-text-caption)]">Minimum 8 characters</p>
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[var(--hero-accent)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Creating account…" : "Get started"}
            </button>
          </form>
          <p className="mt-4 text-sm text-[var(--hero-text-secondary, #9ca3af)]">
            Already have an account?{" "}
            <a href="/login" className="text-[var(--hero-accent)] hover:underline">
              Log in
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
