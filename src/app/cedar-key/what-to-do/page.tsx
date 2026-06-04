import Link from "next/link";

import { cedarKeyChamberCategories } from "@/lib/cedar-key/chamber";

export const metadata = {
  title: "What to do in Cedar Key | Visitor trip guide",
  description:
    "Official chamber-sourced Cedar Key activity listings for charters, tours, and rentals.",
};

const playCategory = cedarKeyChamberCategories[1];

export default function CedarKeyWhatToDoPage() {
  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="rounded-2xl border border-cyan-900/10 bg-white/80 p-6 shadow-sm sm:p-8">
          <p className="ledger-label text-sm font-semibold">What to do</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            Cedar Key activities, tours, and charters from the official directory.
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
            Start here if you want the actual visitor options instead of a generic list of things somebody hopes are fun.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href={playCategory.href}
              rel="noreferrer"
              target="_blank"
            >
              Open the official Play page
            </a>
            <Link
              className="btn-secondary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href="/cedar-key"
            >
              Back to Cedar Key guide
            </Link>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Official grouping</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">The chamber organizes activities around how visitors actually use them.</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">{playCategory.intro}</p>
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Useful angle</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                This page should make it easy to choose a charter, tour, or rental without hunting around.
              </p>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Sample listings</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">A few concrete play options.</h2>
            <div className="mt-5 space-y-3">
              {playCategory.sampleListings.map((item) => (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={item.name}>
                  <p className="text-base font-semibold text-slate-950">{item.name}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{item.details}</p>
                </div>
              ))}
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
