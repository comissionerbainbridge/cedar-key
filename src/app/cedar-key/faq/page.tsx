import Link from "next/link";

export const metadata = {
  title: "Cedar Key visitor FAQ | Visitor trip guide",
  description:
    "Short, practical answers to common Cedar Key visitor questions.",
};

const faqItems = [
  {
    q: "How long should I stay?",
    a: "Long enough to slow down. For many visitors that means one overnight; if you want more than a drive-through, give yourself time to eat, walk, and sit for a while.",
  },
  {
    q: "Do I need a car?",
    a: "Usually yes to get there, but once you arrive you can keep the plan simple and local. The small scale is part of the appeal.",
  },
  {
    q: "Where should I start?",
    a: "Start with the guide hub, then go straight to parking, getting around, and best time to visit if you have not already solved those questions.",
  },
  {
    q: "Is this a day trip or an overnight destination?",
    a: "It can be either, but it tends to feel better when you give it enough time to settle into the pace of the place.",
  },
  {
    q: "What is the point of this page?",
    a: "To answer the first visitor questions quickly without making you dig through a generic travel article.",
  },
] as const;

export default function CedarKeyFaqPage() {
  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="rounded-2xl border border-cyan-900/10 bg-white/80 p-6 shadow-sm sm:p-8">
          <p className="ledger-label text-sm font-semibold">Visitor FAQ</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">Cedar Key questions, answered plainly.</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
            Short answers for the things travelers ask before they decide whether the trip is worth it.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href="/cedar-key"
            >
              Back to Cedar Key guide
            </Link>
            <Link
              className="btn-secondary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href="/cedar-key/parking"
            >
              Start with parking
            </Link>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="ledger-label text-sm font-semibold">Common questions</p>
          <div className="mt-5 grid gap-4">
            {faqItems.map((item) => (
              <article className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={item.q}>
                <h2 className="text-lg font-semibold text-slate-950">{item.q}</h2>
                <p className="mt-2 text-base leading-7 text-slate-600">{item.a}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
