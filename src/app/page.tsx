import Link from "next/link";

const features = [
  {
    title: "Trip records",
    body: "Save photos, catches, notes, customers, conditions, and vessel context in one working ledger.",
  },
  {
    title: "Content generation",
    body: "Turn real trip details into captions, recaps, follow-up drafts, and post ideas that fit the charter.",
  },
  {
    title: "Customer follow-up",
    body: "Remember who came aboard, what they caught, and when it is time to invite them back.",
  },
  {
    title: "Booking calendar",
    body: "Keep trip requests and completed charters tied to customers, proof, and future trip records.",
  },
  {
    title: "Slow-week posts",
    body: "Reuse old trip proof when the calendar is light, so the business stays visible between charters.",
  },
  {
    title: "Tide-aware planning",
    body: "Prepare for operating windows, weather context, and local patterns without turning into generic booking software.",
  },
];

const steps = [
  {
    eyebrow: "01",
    title: "Log the trip",
    body: "Capture photos, catches, notes, voice logs, customers, and the moments worth remembering.",
  },
  {
    eyebrow: "02",
    title: "Generate content",
    body: "CatchLedger turns trip activity into social posts, recaps, follow-ups, and future content ideas.",
  },
  {
    eyebrow: "03",
    title: "Book the next trip",
    body: "Customer history, regional proof, and repeatable follow-up keep the trip working after the boat is back.",
  },
];

const proofStats = [
  ["Trip", "Photos, notes, catches"],
  ["Customer", "Memory and follow-up"],
  ["Content", "Posts and recaps"],
  ["Proof", "What books the next one"],
];

function CtaButtons() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Link
        className="flex min-h-12 items-center justify-center rounded-md border border-[#f0b429] bg-[#f0b429] px-5 text-base font-black text-[#071827] shadow-[0_10px_24px_rgba(7,24,39,0.24)] transition hover:bg-[#ffd66a]"
        href="/sign-up"
      >
        Start Free
      </Link>
      <Link
        className="flex min-h-12 items-center justify-center rounded-md border border-[#c8922e]/80 bg-[#071827]/35 px-5 text-base font-bold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
        href="#how-it-works"
      >
        See How It Works
      </Link>
    </div>
  );
}

export default function Home() {
  return (
    <main className="app-background text-[#f8f3e8]">
      <header className="app-content border-b border-[#f0b429]/45 bg-[#071827]/92">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link
            className="brand-wordmark text-2xl font-bold text-[#f0b429]"
            href="/"
          >
            CatchLedger
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              className="whitespace-nowrap rounded-md border border-[#c8922e]/70 px-3 py-2 text-sm font-bold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
              href="/sign-in"
            >
              Sign In
            </Link>
            <Link
              className="whitespace-nowrap rounded-md border border-[#f0b429] bg-[#f0b429] px-3 py-2 text-sm font-black text-[#071827] transition hover:bg-[#ffd66a]"
              href="/sign-up"
            >
              Create Account
            </Link>
          </div>
        </nav>
      </header>

      <section className="app-content mx-auto grid min-h-[calc(100dvh-4.5rem)] max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-14">
        <div className="max-w-3xl">
          <p className="ledger-label text-sm font-bold text-[#f0b429]">
            Old Florida charter business software
          </p>
          <h1 className="mt-5 text-5xl font-bold leading-[1.05] text-[#f8f3e8] sm:text-6xl lg:text-7xl">
            Turn every charter into proof that books the next one.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#efe2c6]">
            CatchLedger helps fishing captains turn trips, photos, notes,
            catches, and customer history into social posts, follow-ups,
            booking records, and repeat business.
          </p>
          <div className="mt-8">
            <CtaButtons />
          </div>
        </div>

        <div className="rounded-lg border border-[#c8922e]/60 bg-[#071827]/86 p-4 shadow-[0_22px_54px_rgba(7,24,39,0.32)]">
          <div className="rounded-md border border-[#f0b429]/35 bg-[#f8f3e8] p-4 text-[#071827]">
            <p className="ledger-label text-xs font-bold">
              Charter ledger loop
            </p>
            <div className="mt-4 grid gap-3">
              {proofStats.map(([label, value]) => (
                <div
                  className="flex items-center justify-between gap-4 rounded-md border border-[#cdbf9f] bg-[#efe2c6]/70 px-4 py-3"
                  key={label}
                >
                  <span className="text-sm font-black uppercase tracking-[0.08em] text-[#8a641f]">
                    {label}
                  </span>
                  <span className="text-right text-base font-bold">
                    {value}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-5 border-t border-[#cdbf9f] pt-4 text-base leading-7 text-[#302a20]">
              Booking to trip, trip to content, content to follow-up,
              follow-up to the next booking.
            </p>
          </div>
        </div>
      </section>

      <section className="app-content bg-[#f8f3e8] text-[#18202a]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <p className="ledger-label text-sm font-bold">The problem</p>
            <h2 className="mt-3 text-4xl font-bold leading-tight">
              Good trips disappear too fast.
            </h2>
          </div>
          <p className="text-lg leading-8 text-[#4f4637]">
            Photos sit on phones. Customer names get forgotten. Social posts
            happen randomly. Repeat customers go cold. The proof that should be
            bringing in future bookings gets buried in text threads, camera
            rolls, and half-finished notes.
          </p>
        </div>
      </section>

      <section className="app-content bg-[#efe2c6] text-[#18202a]">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="max-w-3xl">
            <p className="ledger-label text-sm font-bold">The system</p>
            <h2 className="mt-3 text-4xl font-bold leading-tight">
              CatchLedger turns trip activity into marketing assets.
            </h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {features.map((feature) => (
              <article
                className="rounded-lg border border-[#cdbf9f] bg-[#f8f3e8] p-5 shadow-[0_12px_30px_rgba(7,24,39,0.10)]"
                key={feature.title}
              >
                <h3 className="text-2xl font-bold">{feature.title}</h3>
                <p className="mt-3 text-base leading-7 text-[#4f4637]">
                  {feature.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="app-content bg-[#123047] text-[#f8f3e8]"
        id="how-it-works"
      >
        <div className="mx-auto max-w-6xl px-4 py-14">
          <p className="ledger-label text-sm font-bold text-[#f0b429]">
            How it works
          </p>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {steps.map((step) => (
              <article
                className="rounded-lg border border-[#c8922e]/55 bg-[#071827]/55 p-5"
                key={step.title}
              >
                <p className="text-sm font-black text-[#f0b429]">
                  {step.eyebrow}
                </p>
                <h3 className="mt-3 text-2xl font-bold">{step.title}</h3>
                <p className="mt-3 text-base leading-7 text-[#efe2c6]">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="app-content bg-[#f8f3e8] text-[#18202a]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 lg:grid-cols-2">
          <article className="rounded-lg border border-[#cdbf9f] bg-[#efe2c6]/80 p-6">
            <p className="ledger-label text-sm font-bold">Content engine</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight">
              Built for captains who would rather fish than post.
            </h2>
            <p className="mt-4 text-base leading-7 text-[#4f4637]">
              CatchLedger uses each captain&apos;s brand direction, marketing
              tone, default music style, and trip history to help generate
              content that fits the business instead of sounding generic.
            </p>
          </article>
          <article className="rounded-lg border border-[#cdbf9f] bg-[#efe2c6]/80 p-6">
            <p className="ledger-label text-sm font-bold">Booking and CRM</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight">
              More than a calendar. Less chaos than a notebook.
            </h2>
            <p className="mt-4 text-base leading-7 text-[#4f4637]">
              Booking requests, customer records, repeat-booking opportunities,
              and completed charter history belong in the same loop as trip
              proof and follow-up.
            </p>
          </article>
        </div>
      </section>

      <section className="app-content bg-[#071827] text-[#f8f3e8]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="ledger-label text-sm font-bold text-[#f0b429]">
              Your best marketing already happened.
            </p>
            <h2 className="mt-3 text-4xl font-bold leading-tight">
              Start building a ledger that sells for you.
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              className="flex min-h-12 items-center justify-center rounded-md border border-[#f0b429] bg-[#f0b429] px-5 text-base font-black text-[#071827] transition hover:bg-[#ffd66a]"
              href="/sign-up"
            >
              Create Account
            </Link>
            <Link
              className="flex min-h-12 items-center justify-center rounded-md border border-[#c8922e]/80 px-5 text-base font-bold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
              href="/sign-in"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
