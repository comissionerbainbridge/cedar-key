import Link from "next/link";

import { cedarKeyChamberCategories, cedarKeyChamberSource } from "@/lib/cedar-key/chamber";

export const metadata = {
  title: "Where to eat in Cedar Key | Visitor trip guide",
  description:
    "Official chamber-sourced Cedar Key eat and drink listings, organized for visitors.",
};

const eatCategory = cedarKeyChamberCategories[0];

export default function CedarKeyWhereToEatPage() {
  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="rounded-2xl border border-cyan-900/10 bg-white/80 p-6 shadow-sm sm:p-8">
          <p className="ledger-label text-sm font-semibold">Where to eat</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            Cedar Key eat and drink options from the chamber directory.
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
            This page is a clean starting point for travelers who want to know what is actually listed before they get hungry.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href={eatCategory.href}
              rel="noreferrer"
              target="_blank"
            >
              Open the official Eat & Drink page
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
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">The chamber groups food by use case.</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">{eatCategory.intro}</p>
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Source note</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Listings are seeded from the official chamber site, not guessed from stale map pins.
              </p>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Sample listings</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">A few concrete places to start with.</h2>
            <div className="mt-5 space-y-3">
              {eatCategory.sampleListings.map((item) => (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={item.name}>
                  <p className="text-base font-semibold text-slate-950">{item.name}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{item.details}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-cyan-800">Official source</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{cedarKeyChamberSource.title}</p>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
