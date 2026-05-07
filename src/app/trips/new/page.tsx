import Link from "next/link";

export default async function NewTripPage() {
  return (
    <div className="space-y-6">
      <section className="page-hero">
        <Link className="text-sm font-medium text-cyan-800" href="/proof-library">
          Back to Ledger
        </Link>
        <p className="mt-4 ledger-label text-sm font-semibold">
          New trip
        </p>
        <h1 className="mt-2 text-3xl font-semibold">How are you logging this trip?</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
          Start a live trip from the boat, or enter a past trip with the full
          ledger form.
        </p>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <Link
          className="ledger-card rounded-lg p-6 transition hover:-translate-y-0.5 hover:border-[#f0b429]"
          href="/trips/start"
        >
          <p className="ledger-label text-sm font-semibold">On the boat</p>
          <h2 className="mt-3 text-2xl font-semibold">Start trip</h2>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Open the simple capture screen for photos, voice notes, catch logs,
            and quick captain notes while the trip is happening.
          </p>
          <span className="mt-5 inline-flex h-12 items-center rounded-md px-5 text-base font-semibold btn-primary-ledger">
            Start live capture
          </span>
        </Link>
        <Link
          className="ledger-card rounded-lg p-6 transition hover:-translate-y-0.5 hover:border-[#c8922e]"
          href="/trips/new/backfill"
        >
          <p className="ledger-label text-sm font-semibold">After the fact</p>
          <h2 className="mt-3 text-2xl font-semibold">Enter past trip</h2>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Use the complete trip form when you are catching up from notes,
            photos, or a conversation after the boat is back.
          </p>
          <span className="mt-5 inline-flex h-12 items-center rounded-md px-5 text-base font-semibold btn-secondary-ledger">
            Open full form
          </span>
        </Link>
      </section>
    </div>
  );
}
