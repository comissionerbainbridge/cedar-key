import Link from "next/link";

import { cedarKeyChamberCategories } from "@/lib/cedar-key/chamber";
import { cedarKeyVisitorBasics } from "@/lib/cedar-key/visitor-basics";

export const metadata = {
  title: "Getting around Cedar Key | Visitor trip guide",
  description:
    "Practical getting-around notes for Cedar Key visitors, with chamber-sourced mobility clues.",
};

const gettingAround = cedarKeyVisitorBasics.gettingAround;
const mobilitySignals = [
  cedarKeyChamberCategories[1].sampleListings[3],
  cedarKeyChamberCategories[1].sampleListings[0],
];

export default function CedarKeyGettingAroundPage() {
  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="rounded-2xl border border-cyan-900/10 bg-white/80 p-6 shadow-sm sm:p-8">
          <p className="ledger-label text-sm font-semibold">Getting around</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            {gettingAround.title} should match the pace of your trip.
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">{gettingAround.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              className="btn-secondary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href="/cedar-key/parking"
            >
              Parking notes
            </Link>
            <Link
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href="/cedar-key"
            >
              Back to Cedar Key guide
            </Link>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Mobility signal</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">The chamber directory already hints at the local rhythm.</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              These listings are enough to justify a simple, low-friction plan rather than a complicated transit story.
            </p>
            <div className="mt-5 space-y-3">
              {mobilitySignals.map((item) => (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={item.name}>
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-cyan-800">{item.name}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.details}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Getting-around notes</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Keep the movement plan simple.</h2>
            <ul className="mt-5 space-y-4 text-base leading-7 text-slate-600">
              {gettingAround.notes.map((item) => (
                <li className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={item}>
                  <p>{item}</p>
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Source anchor</p>
              <a
                className="mt-2 block text-base font-semibold text-cyan-800 underline decoration-cyan-200 underline-offset-4"
                href={gettingAround.sourceHref}
                rel="noreferrer"
                target="_blank"
              >
                Chamber play listings
              </a>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
