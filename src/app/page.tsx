import Link from "next/link";

export default function Home() {
  return (
    <main className="app-background px-4 py-6 text-[#f8f3e8]">
      <section className="app-content mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-5xl flex-col justify-between">
        <nav className="flex items-center justify-between">
          <p className="brand-wordmark text-2xl font-bold text-[#f0b429]">
            CatchLedger
          </p>
          <Link
            className="rounded-md border border-[#c8922e]/80 px-3 py-2 text-sm font-semibold"
            href="/sign-in"
          >
            Sign in
          </Link>
        </nav>
        <div className="max-w-2xl py-16">
          <p className="ledger-label text-sm font-semibold text-[#f0b429]">
            Social proof books trips
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-6xl">
            Catch fish, create content, book.
          </h1>
          <p className="mt-5 text-lg leading-8 text-[#f8f3e8]">
            CatchLedger is a phone-first workflow for charter captains who need
            to turn trip records, media, and follow-up into reusable proof.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              className="btn-primary-ledger flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold"
              href="/sign-up"
            >
              Create account
            </Link>
            <Link
              className="flex h-12 items-center justify-center rounded-md border border-[#c8922e]/80 px-5 text-base font-semibold"
              href="/dashboard"
            >
              Open dashboard
            </Link>
          </div>
        </div>
        <div className="grid gap-3 pb-6 sm:grid-cols-3">
          {["Trip logs", "Proof library", "Follow-up tasks"].map((item) => (
            <div className="rounded-lg border border-[#c8922e]/50 bg-[#071827]/75 p-4" key={item}>
              <p className="font-semibold">{item}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
