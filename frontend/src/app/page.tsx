import Hero from "@/components/Hero";
import FaqAccordion from "@/components/FaqAccordion";

const faqItems = [
  {
    id: "what-is-devtrack",
    question: "What is DevTrack?",
    answer:
      "DevTrack is a learning platform for developers that combines personalized roadmaps, a daily feed of curated content, and gamification (XP, streaks, achievements) to keep your skills growing consistently.",
  },
  {
    id: "how-assessment-works",
    question: "How does the skill assessment work?",
    answer:
      "You take a short skill assessment that calibrates your starting level across key topics. Your results are used to tailor your roadmap and the content you see in your daily feed.",
  },
  {
    id: "xp-and-streaks",
    question: "How do I earn XP and keep my streak?",
    answer:
      "You earn XP by completing content in your daily feed — articles, videos, quizzes, and exercises. Completing items day after day builds your streak, and achievements unlock as you hit milestones.",
  },
  {
    id: "how-roadmaps-built",
    question: "How are roadmaps built?",
    answer:
      "Roadmaps are generated from your assessment results and goals, breaking a skill area into ordered steps. You progress through them at your own pace and can track completion on your dashboard.",
  },
  {
    id: "daily-feed-personalization",
    question: "How is the daily feed personalized?",
    answer:
      "The daily feed is tuned to your roadmap and current level, surfacing a fresh mix of articles, videos, quizzes, and exercises each day so the content always matches where you are.",
  },
  {
    id: "notification-preferences",
    question: "How do I manage notification preferences?",
    answer:
      "In your settings you can choose your reminder channels, set your daily reminder time, and control data privacy options — so notifications arrive exactly how and when you want them.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <section className="max-w-3xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          Everything you need to know about getting started with DevTrack —
          from your first assessment to daily streaks and roadmaps.
        </p>
        <div className="mt-8">
          <FaqAccordion items={faqItems} />
        </div>
      </section>
      <footer className="border-t border-zinc-200 py-8 dark:border-zinc-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            &copy; {new Date().getFullYear()} DevTrack. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-zinc-500 dark:text-zinc-400">
            <a href="/login" className="transition-colors hover:text-brand-primary">
              Log in
            </a>
            <a href="/assessment" className="transition-colors hover:text-brand-primary">
              Assessment
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
