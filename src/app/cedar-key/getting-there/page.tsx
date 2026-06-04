import Link from "next/link";

import { cedarKeyChamberSource } from "@/lib/cedar-key/chamber";

export const metadata = {
  title: "Getting to Cedar Key | Visitor trip guide",
  description:
    "Practical arrival notes for Cedar Key visitors, with official chamber contact info and source links.",
};

const arrivalNotes = [
  {
    title: "Start with the official source",
    body: "Use the chamber site first so you are not relying on stale screenshots or old directory copies.",
  },
  {
    title: "Confirm the basics before you leave",
    body: "Check the chamber contact page for current hours, then make your route and arrival plan from there.",
  },
  {
    title: "Treat arrival as part of the trip",
    body: "Cedar Key works best when you arrive with enough time to slow down and orient yourself instead of rushing through it.",
  },
] as const;

const quickLinks = [
  { label: "Cedar Key guide", href: "/cedar-key" },
  { label: "Where to eat", href: "/cedar-key/where-to-eat" },
  { label: "What to do", href: "/cedar-key/what-to-do" },
  { label: "Where to stay", href: "/cedar-key/where-to-stay" },
  { label: "When to visit", href: "/cedar-key/when-to-visit" },
] as const;

export default function CedarKeyGettingTherePage() {
  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="rounded-2xl border border-cyan-900/10 bg-white/80 p-6 shadow-sm sm:p-8">
          <p className="ledger-label text-sm font-semibold">Getting there</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            Cedar Key arrival notes that reduce guesswork.
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
            Start with the official chamber information, confirm the address and hours,
            and make the trip feel easy before you get on the road.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href={cedarKeyChamberSource.baseUrl}
              rel="noreferrer"
              target="_blank"
            >
              Open the official chamber site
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
            <p className="ledger-label text-sm font-semibold">Official source</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Use the chamber as the starting point.</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Address</p>
                <p className="mt-2 text-base font-semibold text-slate-950">{cedarKeyChamberSource.contact.address}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Phone</p>
                <p className="mt-2 text-base font-semibold text-slate-950">{cedarKeyChamberSource.contact.phone}</p>
              </div>
              <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Hours</p>
                <p className="mt-2 text-base font-semibold text-slate-950">{cedarKeyChamberSource.contact.hours}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Confirm current hours on the official contact page before you commit to the drive.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {quickLinks.map((item) => (
                <Link
                  className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-cyan-300 hover:bg-cyan-50/40"
                  href={item.href}
                  key={item.href}
                >
                  <p className="text-sm font-semibold text-cyan-800">{item.label}</p>
                </Link>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Arrival notes</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">What the visitor needs to know.</h2>
            <ul className="mt-5 space-y-4 text-base leading-7 text-slate-600">
              {arrivalNotes.map((item) => (
                <li className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={item.title}>
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-cyan-800">{item.title}</p>
                  <p className="mt-2">{item.body}</p>
                </li>
              ))}
            </ul>
          </article>
        </section>
      </div>
    </main>
  );
}
