import type { CedarKeyListing } from "@/lib/cedar-key";

export function CedarKeyDetailHeader({ listing }: Readonly<{ listing: CedarKeyListing }>) {
  return (
    <section className="page-hero">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="ledger-label text-sm font-bold">{listing.category} / {listing.premium ? "premium" : "free"}</p>
          <h1 className="mt-2 text-4xl font-bold leading-tight text-[#18202a] sm:text-5xl">{listing.title}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-[#4f4637]">{listing.summary}</p>
        </div>
        <div className="rounded-full bg-[#071827] px-4 py-2 text-sm font-black uppercase tracking-[0.08em] text-[#f8f3e8]">
          {listing.priceLabel}
        </div>
      </div>
    </section>
  );
}
