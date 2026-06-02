import Link from "next/link";
import type { CedarKeyListing } from "@/lib/cedar-key";

export function CedarKeyListingCard({ listing }: Readonly<{ listing: CedarKeyListing }>) {
  return (
    <article className="ledger-card h-full rounded-lg p-4 transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(7,24,39,0.16)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="ledger-label text-xs font-bold">{listing.category}</p>
          <h3 className="mt-2 text-2xl font-bold text-[#18202a]">{listing.title}</h3>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.08em] ${
            listing.premium ? "bg-[#071827] text-[#f8f3e8]" : "bg-[#efe2c6] text-[#7b5b1f]"
          }`}
        >
          {listing.premium ? "Premium" : "Free"}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-[#4f4637]">{listing.summary}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[#7b5b1f]">
        <span className="rounded-full bg-[#efe2c6] px-3 py-1">{listing.location}</span>
        <span className="rounded-full bg-[#efe2c6] px-3 py-1">{listing.priceLabel}</span>
      </div>
      <ul className="mt-4 space-y-2 text-sm leading-6 text-[#4f4637]">
        {listing.highlights.map((highlight) => (
          <li className="flex gap-2" key={highlight}>
            <span className="mt-1 h-2 w-2 rounded-full bg-[#f0b429]" />
            <span>{highlight}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5">
        <Link
          className="btn-primary-ledger inline-flex min-h-11 items-center justify-center rounded-md px-4 text-sm font-black transition"
          href={`/cedar-key/business/${listing.slug}`}
        >
          View listing
        </Link>
      </div>
    </article>
  );
}
