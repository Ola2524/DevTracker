import Hero from "@/components/Hero";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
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
