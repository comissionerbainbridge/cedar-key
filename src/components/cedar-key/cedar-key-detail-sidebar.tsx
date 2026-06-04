import Link from "next/link";
import type { CedarKeyListing } from "@/lib/cedar-key";
import { buildCedarKeyInquiryHref, cedarKeyTown } from "@/lib/cedar-key";

const offer = cedarKeyTown.businessOffer;

export function CedarKeyDetailSidebar({ listing }: Readonly<{ listing: CedarKeyListing }>) {
  const inquiryHref = buildCedarKeyInquiryHref({
    category: listing.category,
    listingTitle: listing.title,
  });

  return (
    <aside className="ledger-card rounded-lg p-5">
      <p className="ledger-label text-sm font-bold">Listing details</p>
      <dl className="mt-4 space-y-4 text-sm leading-6 text-[#4f4637]">
        <div>
          <dt className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">Location</dt>
          <dd className="mt-1 font-semibold text-[#18202a]">{listing.location}</dd>
        </div>
        <div>
          <dt className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">Neighborhood</dt>
          <dd className="mt-1 font-semibold text-[#18202a]">{listing.neighborhood}</dd>
        </div>
        <div>
          <dt className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">Price label</dt>
          <dd className="mt-1 font-semibold text-[#18202a]">{listing.priceLabel}</dd>
        </div>
      </dl>
      <div className="mt-6 rounded-md bg-[#efe2c6] p-4">
        <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">Why it works</p>
        <p className="mt-2 text-sm leading-6 text-[#4f4637]">{listing.businessPitch}</p>
      </div>
      <div className="mt-6 rounded-md border border-[#cdbf9f] bg-[#f8f3e8] p-4">
        <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">Business offer</p>
        <p className="mt-2 text-sm font-bold text-[#18202a]">{offer.price}</p>
        <p className="mt-2 text-sm leading-6 text-[#4f4637]">{offer.headline}</p>
      </div>
      <div className="mt-6">
        <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">Highlights</p>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-[#4f4637]">
          {listing.highlights.map((highlight) => (
            <li className="flex gap-2" key={highlight}>
              <span className="mt-1 h-2 w-2 rounded-full bg-[#f0b429]" />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 flex flex-col gap-3">
        <Link className="btn-primary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-sm font-black transition" href={inquiryHref}>
          Claim a launch slot
        </Link>
        <Link className="btn-secondary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-sm font-bold transition" href="/cedar-key/for-businesses">
          Upgrade a Cedar Key business
        </Link>
        <Link className="btn-secondary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-sm font-bold transition" href="/cedar-key">
          Back to overview
        </Link>
      </div>
    </aside>
  );
}
