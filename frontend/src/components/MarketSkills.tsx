'use client';

import { useEffect, useState } from 'react';

import { API_URL } from '@/lib/api';

interface MarketSkill {
  skillName: string;
  demandRank: number;
}

export default function MarketSkills() {
  const [skills, setSkills] = useState<{ skills: MarketSkill[] }>({
    skills: [],
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`${API_URL}/market/skills?track=BACKEND&limit=5`);
        if (!res.ok) return;
        const data: { skills?: MarketSkill[] } | null = await res.json();
        if (!cancelled) {
          setSkills({ skills: data?.skills ?? [] });
        }
      } catch {
        // Backend unreachable — keep the empty state, never crash.
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const items = skills?.skills ?? [];

  return (
    <div className="mt-12 rounded-xl border border-black/[.08] bg-white p-6 shadow-sm dark:border-white/[.145] dark:bg-background">
      <h3 className="text-lg font-semibold tracking-tight text-foreground dark:text-zinc-50">
        Top in-demand backend skills
      </h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          Live market data is unavailable right now. Check back soon.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((skill) => (
            <li
              key={skill.skillName}
              className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-black/[.05] text-xs font-semibold text-foreground dark:bg-white/[.08] dark:text-zinc-50">
                {skill.demandRank}
              </span>
              <span>{skill.skillName}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
