import Link from "next/link";
import { buildCedarKeyInquiryHref, cedarKeyTown } from "@/lib/cedar-key";

const offer = cedarKeyTown.businessOffer;
const inquiryHref = buildCedarKeyInquiryHref();

export function CedarKeyPremiumCta() {
  return (
    <section className="ledger-card rounded-lg p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <p className="ledger-label text-sm font-bold">{offer.eyebrow}</p>
          <h2 className="mt-2 text-3xl font-bold text-[#18202a]">{offer.headline}</h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[#4f4637]">{offer.description}</p>
          <p className="mt-4 inline-flex rounded-full bg-[#071827] px-4 py-2 text-sm font-black uppercase tracking-[0.08em] text-[#f8f3e8]">
            {offer.price}
          </p>
        </div>
        <div className="flex flex-col gap-3 lg:items-end">
          <Link
            className="btn-primary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-base font-black transition"
            href={inquiryHref}
          >
            Claim a launch slot
          </Link>
          <Link
            className="btn-secondary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-base font-bold transition"
            href="/cedar-key/for-businesses"
          >
            See the full offer
          </Link>
        </div>
      </div>
      <div className="mt-5 grid gap-3 border-t border-[#cdbf9f] pt-5 md:grid-cols-3">
        {offer.includes.map((item) => (
          <div className="rounded-md bg-[#f8f3e8] p-3 text-sm leading-6 text-[#4f4637]" key={item}>
            {item}
          </div>
        ))}
      </div>
    </section>
  );
}
