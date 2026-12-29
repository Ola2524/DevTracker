"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getMe } from "@/lib/api";
import type { MeResponse } from "@/types/api";

export default function DashboardPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    getMe(token)
      .then((res) => {
        if (!cancelled) {
          setMe(res);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load your profile.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="flex flex-col min-h-screen bg-[var(--hero-bg)] text-[var(--hero-text-primary)]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-[var(--hero-border)] bg-[var(--hero-card-bg,rgba(13,21,38,0.9))] p-8 shadow-lg">
          <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
          {loading && <p className="text-sm text-[var(--hero-text-secondary)]">Loading your profile…</p>}
          {error && <p className="text-sm text-red-400">{error}</p>}
          {me && (
            <div className="space-y-2">
              <p className="text-lg font-semibold">
                Welcome{me.user.name ? `, ${me.user.name}` : ""}!
              </p>
              <p className="text-sm text-[var(--hero-text-secondary)]">{me.user.email}</p>
              {me.profile && (
                <p className="text-sm text-[var(--hero-text-secondary)]">
                  Level {me.profile.gamifiedLevel} · {me.profile.xp} XP · {me.profile.streakCount}-day streak
                </p>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
