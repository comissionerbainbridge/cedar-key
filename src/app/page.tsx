import Link from "next/link";

const outcomes = [
  ["Booking", "Requests tied to customers and trip records"],
  ["Trip", "Photos, notes, catches, crew, and conditions"],
  ["Proof", "Documented catch history and public posts"],
  ["Follow-up", "Customer memories, reminders, and repeat trips"],
];

const features = [
  {
    title: "On-boat trip ledger",
    body: "Capture photos, catches, voice notes, customer details, and the story of the day while the proof is still fresh.",
  },
  {
    title: "Documented catch history",
    body: "Build a public record of species, photos, and trip context without pretending every fish is formally verified.",
  },
  {
    title: "Booking requests",
    body: "Offer simple charter requests that feed customers, trip stubs, and future content instead of becoming generic booking software.",
  },
  {
    title: "Crew contribution",
    body: "Let first mates help collect photos, catch details, notes, and voice logs under the captain's business account.",
  },
  {
    title: "Regional discovery",
    body: "Organize captains, species, directory listings, and future badges around real fishing regions customers understand.",
  },
  {
    title: "Content direction",
    body: "Use the captain's brand voice, boundaries, music style, and call to action so generated drafts sound like the business.",
  },
];

const steps = [
  {
    eyebrow: "01",
    title: "Record the charter",
    body: "Start with a booking or live trip, then collect the photos, catches, notes, and customer memory.",
  },
  {
    eyebrow: "02",
    title: "Turn it into proof",
    body: "CatchLedger organizes the trip into documented catches, customer history, public profile activity, and reusable media.",
  },
  {
    eyebrow: "03",
    title: "Use it to book again",
    body: "Generate social posts, follow-up drafts, slow-week content, and reminders that keep the trip working after the boat is back.",
  },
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
        className="flex min-h-12 items-center justify-center rounded-md border border-[#c8922e]/80 bg-[#071827] px-5 text-base font-bold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
        href="#how-it-works"
      >
        See How It Works
      </Link>
    </div>
  );
}

function MiniLedger() {
  return (
    <div className="rounded-lg border border-[#c8922e]/70 bg-[#071827] p-4 shadow-[0_24px_60px_rgba(7,24,39,0.40)]">
      <div className="rounded-md border border-[#f0b429]/35 bg-[#f8f3e8] p-4 text-[#071827]">
        <div className="flex items-start justify-between gap-4 border-b border-[#cdbf9f] pb-4">
          <div>
            <p className="ledger-label text-xs font-bold">Trip proof packet</p>
            <h2 className="mt-2 text-2xl font-black">Cedar Key redfish morning</h2>
          </div>
          <span className="rounded-full bg-[#486b5a] px-3 py-1 text-xs font-black uppercase tracking-[0.08em] text-white">
            Posted
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-md bg-[#efe2c6] p-3">
            <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">
              Documented catch
            </p>
            <p className="mt-1 text-lg font-black">2 redfish, 1 trout</p>
          </div>
          <div className="rounded-md bg-[#efe2c6] p-3">
            <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">
              Customer memory
            </p>
            <p className="mt-1 text-lg font-black">First slot redfish</p>
          </div>
          <div className="rounded-md bg-[#efe2c6] p-3">
            <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">
              Content draft
            </p>
            <p className="mt-1 text-lg font-black">Ready for Facebook</p>
          </div>
          <div className="rounded-md bg-[#efe2c6] p-3">
            <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">
              Follow-up
            </p>
            <p className="mt-1 text-lg font-black">Invite back in 90 days</p>
          </div>
        </div>
        <p className="mt-4 border-t border-[#cdbf9f] pt-4 text-base leading-7 text-[#302a20]">
          The captain fishes. CatchLedger remembers the brand, the trip, the
          customer, the photos, and the next useful action.
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="app-background text-[#f8f3e8]">
      <header className="app-content border-b border-[#f0b429]/45 bg-[#071827]">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link
            className="brand-wordmark text-2xl font-bold text-[#f0b429]"
            href="/"
          >
            CatchLedger
          </Link>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              className="whitespace-nowrap rounded-md border border-[#c8922e]/70 px-3 py-2 text-sm font-bold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
              href="/regions"
            >
              Regions
            </Link>
            <Link
              className="whitespace-nowrap rounded-md border border-[#c8922e]/70 px-3 py-2 text-sm font-bold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
              href="/species"
            >
              Species
            </Link>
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

      <section className="app-content mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_0.92fr] lg:items-center lg:py-16">
        <div className="max-w-3xl">
          <p className="ledger-label text-sm font-bold text-[#f0b429]">
            Charter business proof system
          </p>
          <h1 className="mt-5 text-5xl font-bold leading-[1.05] text-[#f8f3e8] sm:text-6xl lg:text-7xl">
            Turn every charter into proof that books the next one.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#efe2c6]">
            CatchLedger helps fishing captains turn bookings, trips, photos,
            notes, catches, and customer history into social proof, customer
            follow-up, public credibility, and repeat business.
          </p>
          <div className="mt-8">
            <CtaButtons />
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {outcomes.map(([label, value]) => (
              <div
                className="rounded-md border border-[#c8922e]/55 bg-[#071827] px-4 py-3"
                key={label}
              >
                <p className="text-xs font-black uppercase tracking-[0.12em] text-[#f0b429]">
                  {label}
                </p>
                <p className="mt-1 text-sm leading-6 text-[#efe2c6]">{value}</p>
              </div>
            ))}
          </div>
        </div>
        <MiniLedger />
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
            happen randomly. Repeat customers go cold. Catch proof gets buried
            in text threads, camera rolls, and notes nobody turns into marketing.
          </p>
        </div>
      </section>

      <section className="app-content bg-[#efe2c6] text-[#18202a]">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="max-w-3xl">
            <p className="ledger-label text-sm font-bold">The operating loop</p>
            <h2 className="mt-3 text-4xl font-bold leading-tight">
              Every charter becomes a content asset, customer record, and future
              sales opportunity.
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
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {steps.map((step) => (
              <article
                className="rounded-lg border border-[#c8922e]/55 bg-[#071827] p-5"
                key={step.eyebrow}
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
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-2">
          <div>
            <p className="ledger-label text-sm font-bold">Content engine</p>
            <h2 className="mt-3 text-4xl font-bold leading-tight">
              Built for captains who would rather fish than post.
            </h2>
            <p className="mt-4 text-lg leading-8 text-[#4f4637]">
              CatchLedger uses each business&apos;s brand direction, marketing
              tone, default music style, content boundaries, and real trip
              history to draft posts that sound grounded instead of generic.
            </p>
          </div>
          <div>
            <p className="ledger-label text-sm font-bold">Booking and CRM</p>
            <h2 className="mt-3 text-4xl font-bold leading-tight">
              More than a calendar. Less chaos than a notebook.
            </h2>
            <p className="mt-4 text-lg leading-8 text-[#4f4637]">
              Trip requests, customer records, documented catches, and follow-up
              reminders stay connected so a good day on the water can turn into
              the next booking.
            </p>
          </div>
        </div>
      </section>

      <section className="app-content bg-[#071827] text-[#f8f3e8]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="ledger-label text-sm font-bold text-[#f0b429]">
              Ready when the next trip happens
            </p>
            <h2 className="mt-3 max-w-3xl text-4xl font-bold leading-tight">
              Start building a ledger that sells for you.
            </h2>
          </div>
          <CtaButtons />
        </div>
      </section>
    </main>
  );
}
