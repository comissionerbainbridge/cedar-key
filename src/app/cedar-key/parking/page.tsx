import Link from "next/link";

import { cedarKeyVisitorBasics } from "@/lib/cedar-key/visitor-basics";

export const metadata = {
  title: "Parking in Cedar Key | Visitor trip guide",
  description:
    "Practical parking notes for Cedar Key visitors, with official chamber contact and map links.",
};

const parking = cedarKeyVisitorBasics.parking;

export default function CedarKeyParkingPage() {
  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="rounded-2xl border border-cyan-900/10 bg-white/80 p-6 shadow-sm sm:p-8">
          <p className="ledger-label text-sm font-semibold">Parking</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            {parking.title} is part of the Cedar Key arrival plan.
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">{parking.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href={parking.sourceHref}
              rel="noreferrer"
              target="_blank"
            >
              Open the official chamber contact page
            </a>
            <a
              className="btn-secondary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href={parking.mapHref}
              rel="noreferrer"
              target="_blank"
            >
              Open the map link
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
            <p className="ledger-label text-sm font-semibold">Source anchor</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Use the official address first.</h2>
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{parking.sourceLabel}</p>
                <a
                  className="mt-2 block text-base font-semibold text-cyan-800 underline decoration-cyan-200 underline-offset-4"
                  href={parking.sourceHref}
                  rel="noreferrer"
                  target="_blank"
                >
                  Chamber contact page
                </a>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Map link</p>
                <a
                  className="mt-2 block text-base font-semibold text-cyan-800 underline decoration-cyan-200 underline-offset-4"
                  href={parking.mapHref}
                  rel="noreferrer"
                  target="_blank"
                >
                  Google Maps directions anchor
                </a>
              </div>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Parking notes</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">What to assume before you roll in.</h2>
            <ul className="mt-5 space-y-4 text-base leading-7 text-slate-600">
              {parking.notes.map((item) => (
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
