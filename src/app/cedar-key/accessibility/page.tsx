import Link from "next/link";

import { cedarKeyVisitorBasics } from "@/lib/cedar-key/visitor-basics";

export const metadata = {
  title: "Accessibility in Cedar Key | Visitor trip guide",
  description:
    "Practical accessibility notes for Cedar Key visitors, with contact links and planning guidance.",
};

const accessibility = cedarKeyVisitorBasics.accessibility;

export default function CedarKeyAccessibilityPage() {
  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="rounded-2xl border border-cyan-900/10 bg-white/80 p-6 shadow-sm sm:p-8">
          <p className="ledger-label text-sm font-semibold">Accessibility</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{accessibility.title}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">{accessibility.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href={accessibility.sourceHref}
              rel="noreferrer"
              target="_blank"
            >
              Open the chamber contact page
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
            <p className="ledger-label text-sm font-semibold">Contact anchor</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Ask specific questions before you go.</h2>
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{accessibility.sourceLabel}</p>
                <a
                  className="mt-2 block text-base font-semibold text-cyan-800 underline decoration-cyan-200 underline-offset-4"
                  href={accessibility.sourceHref}
                  rel="noreferrer"
                  target="_blank"
                >
                  Chamber contact page
                </a>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">What to ask</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Parking, entry, restrooms, seating, distance, and whether the route is manageable without extra help.
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Accessibility notes</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Make the trip fit the visitor, not the other way around.</h2>
            <ul className="mt-5 space-y-4 text-base leading-7 text-slate-600">
              {accessibility.notes.map((item) => (
                <li className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={item}>
                  <p>{item}</p>
                </li>
              ))}
            </ul>
          </article>
        </section>
      </div>
    </main>
  );
}
