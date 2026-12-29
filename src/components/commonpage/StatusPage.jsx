import { Home } from "lucide-react";

export default function StatusPage({ code, title, description, icon: Icon }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 text-slate-900 dark:bg-slate-950 dark:text-white">
      <section
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 sm:p-10"
        aria-labelledby="status-page-title"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-cyan-400/10 dark:text-cyan-300">
          <Icon aria-hidden="true" className="h-7 w-7" />
        </div>
        <p className="mt-6 text-sm font-bold tracking-[0.2em] text-indigo-600 dark:text-cyan-300">
          {code}
        </p>
        <h1
          id="status-page-title"
          className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
        >
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-400">
          {description}
        </p>
        <a
          href="/"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300 dark:focus:ring-cyan-300 dark:focus:ring-offset-slate-900"
        >
          <Home aria-hidden="true" className="h-4 w-4" />
          Go to homepage
        </a>
      </section>
    </main>
  );
}
