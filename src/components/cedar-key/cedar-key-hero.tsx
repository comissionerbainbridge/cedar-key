import Link from "next/link";

export function CedarKeyHero({
  eyebrow,
  title,
  body,
  stats,
}: Readonly<{
  eyebrow: string;
  title: string;
  body: string;
  stats: readonly { label: string; value: string }[];
}>) {
  return (
    <section className="page-hero overflow-hidden">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <p className="ledger-label text-sm font-bold">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-[1.05] text-[#18202a] sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-[#4f4637]">{body}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              className="btn-primary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-base font-black transition"
              href="/cedar-key/for-businesses"
            >
              List your business
            </Link>
            <Link
              className="btn-secondary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-base font-bold transition"
              href="/cedar-key/stay"
            >
              Explore listings
            </Link>
          </div>
        </div>
        <div className="rounded-xl border border-[#c8922e]/50 bg-[#071827] p-4 text-[#f8f3e8] shadow-[0_24px_60px_rgba(7,24,39,0.28)]">
          <div className="rounded-lg border border-[#c8922e]/35 bg-[#f8f3e8] p-4 text-[#18202a]">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#8a641f]">Guide snapshot</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-md bg-[#efe2c6] p-3">
                  <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">{stat.label}</p>
                  <p className="mt-1 text-lg font-black text-[#18202a]">{stat.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 border-t border-[#cdbf9f] pt-4 text-sm leading-6 text-[#4f4637]">
              Free and premium listings share the same polished public layout, so the town feels coherent and the upgrade path stays obvious.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
