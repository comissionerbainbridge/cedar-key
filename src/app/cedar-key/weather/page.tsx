import Link from "next/link";

import { cedarKeyVisitorBasics } from "@/lib/cedar-key/visitor-basics";

export const metadata = {
  title: "Weather and seasonality in Cedar Key | Visitor trip guide",
  description:
    "Practical weather and seasonality notes for Cedar Key visitors, with forecast and planning links.",
};

const weather = cedarKeyVisitorBasics.weatherAndSeasonality;

export default function CedarKeyWeatherPage() {
  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="rounded-2xl border border-cyan-900/10 bg-white/80 p-6 shadow-sm sm:p-8">
          <p className="ledger-label text-sm font-semibold">Weather and seasonality</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{weather.title}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">{weather.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href={weather.sourceHref}
              rel="noreferrer"
              target="_blank"
            >
              Open a local forecast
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
            <p className="ledger-label text-sm font-semibold">Forecast anchor</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Use weather and calendar together.</h2>
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{weather.sourceLabel}</p>
                <a
                  className="mt-2 block text-base font-semibold text-cyan-800 underline decoration-cyan-200 underline-offset-4"
                  href={weather.sourceHref}
                  rel="noreferrer"
                  target="_blank"
                >
                  Forecast link
                </a>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Calendar anchor</p>
                <a
                  className="mt-2 block text-base font-semibold text-cyan-800 underline decoration-cyan-200 underline-offset-4"
                  href="https://www.cedarkey.org/calendar/"
                  rel="noreferrer"
                  target="_blank"
                >
                  Chamber events calendar
                </a>
              </div>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Seasonality notes</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">What changes with the season.</h2>
            <ul className="mt-5 space-y-4 text-base leading-7 text-slate-600">
              {weather.notes.map((item) => (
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
