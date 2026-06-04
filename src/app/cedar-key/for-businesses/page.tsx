import Link from "next/link";
import { CedarKeyCategoryTabs, CedarKeyPremiumCta, CedarKeySection } from "@/components/cedar-key";
import { buildCedarKeyInquiryHref, cedarKeyTown } from "@/lib/cedar-key";

export const metadata = {
  title: "Cedar Key Visitor Guide | For Businesses",
  description:
    "Premium listing options and upgrade messaging for the Cedar Key guide.",
};

export default function CedarKeyForBusinessesPage() {
  const offer = cedarKeyTown.businessOffer;

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <p className="ledger-label text-sm font-bold">For businesses</p>
        <h1 className="mt-2 text-4xl font-bold leading-tight text-[#18202a] sm:text-5xl">{cedarKeyTown.name} listings are built to convert visitors, not just fill space.</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-[#4f4637]">
          Premium pages give Cedar Key businesses a stronger story, a cleaner visual hierarchy, and a public route into the detail page that can be reused for future towns.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link className="btn-primary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-base font-black transition" href={buildCedarKeyInquiryHref()}>
            Claim a launch slot
          </Link>
          <Link className="btn-secondary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-base font-bold transition" href="/cedar-key/business/cedar-harbor-house">
            Preview a premium page
          </Link>
        </div>
      </section>
      <CedarKeyCategoryTabs active="business" />
      <CedarKeySection
        eyebrow={offer.eyebrow}
        title={offer.headline}
        description={offer.description}
      >
        <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-lg bg-[#071827] p-5 text-[#f8f3e8]">
            <p className="text-xs font-black uppercase tracking-[0.12em] text-[#f0b429]">Starting at</p>
            <p className="mt-2 text-3xl font-black">{offer.price}</p>
            <p className="mt-3 text-sm leading-6 text-[#f8f3e8]/80">
              A simple monthly launch offer keeps the sale easy to explain and easy to replicate to the next town.
            </p>
          </div>
          <div className="rounded-lg border border-[#cdbf9f] bg-[#f8f3e8] p-5">
            <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">What owners get</p>
            <ul className="mt-3 space-y-3 text-sm leading-6 text-[#4f4637]">
              {offer.includes.map((item) => (
                <li className="flex gap-2" key={item}>
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#f0b429]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CedarKeySection>
      <CedarKeyPremiumCta />
      <CedarKeySection eyebrow="Launch checklist" title="What is already visible in this Cedar Key slice" description="The implementation is intentionally simple so it can be cloned into the next town with minimal edits.">
        <ul className="space-y-2 text-sm leading-7 text-[#4f4637]">
          {cedarKeyTown.launchChecklist.map((item) => (
            <li className="flex gap-2" key={item}>
              <span className="mt-1 h-2 w-2 rounded-full bg-[#f0b429]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-7 text-[#4f4637]">{cedarKeyTown.businessPromise}</p>
      </CedarKeySection>
    </div>
  );
}
