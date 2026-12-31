import Link from "next/link";

export default function AssessmentPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 py-2 font-sans dark:bg-black">
      <main className="flex w-full max-w-3xl flex-col items-center justify-center bg-white px-8 py-16 text-black dark:bg-black dark:text-zinc-50">
        <h1 className="text-4xl font-bold tracking-tight">Skill Assessment</h1>
        <p className="mt-4 text-center text-lg text-zinc-600 dark:text-zinc-400">
          DevTrack calibrates your starting level with a short assessment.
        </p>
        <Link
          href="/"
          className="mt-8 flex items-center justify-center rounded-full bg-black px-6 py-3 text-sm font-medium text-zinc-50 transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
        >
          Back to Home
        </Link>
      </main>
    </div>
  );
}
