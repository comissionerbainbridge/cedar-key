import Link from "next/link";
import {
  CedarKeyCategoryTabs,
  CedarKeyHero,
  CedarKeyListingCard,
  CedarKeyPremiumCta,
  CedarKeySection,
} from "@/components/cedar-key";
import {
  cedarKeyTown,
  cedarKeyCategories,
  getCedarKeyCategoryLabel,
  getCedarKeyListingsByCategory,
} from "@/lib/cedar-key";

export const metadata = {
  title: "Cedar Key Visitor Guide",
  description:
    "A premium-feeling public guide for Cedar Key stay, eat, and do listings.",
};

export default function CedarKeyHomePage() {
  return (
    <div className="space-y-6">
      <CedarKeyHero
        eyebrow={cedarKeyTown.heroEyebrow}
        title={cedarKeyTown.heroTitle}
        body={cedarKeyTown.heroBody}
        stats={cedarKeyTown.heroStats}
      />
      <CedarKeyCategoryTabs active="home" />
      <CedarKeySection
        eyebrow="Public guide"
        title="Stay, eat, and do all live in one premium, mobile-first Cedar Key directory."
        description="Each category keeps its own visual hierarchy, but the whole town shares the same brand and booking language so the experience feels unified."
      >
        <div className="grid gap-4 lg:grid-cols-3">
          {cedarKeyCategories.map((category) => {
            const listings = getCedarKeyListingsByCategory(category);
            return (
              <article className="rounded-lg border border-[#cdbf9f] bg-[#f8f3e8] p-4" key={category}>
                <p className="ledger-label text-sm font-bold">{category}</p>
                <h3 className="mt-2 text-2xl font-bold text-[#18202a]">
                  {category === "stay" ? "Where to stay" : category === "eat" ? "Where to eat" : "What to do"}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#4f4637]">
                  {category === "stay"
                    ? "Polished rental cards with a clear route to the detail page."
                    : category === "eat"
                      ? "Restaurants and cafés that are easy to scan on a phone."
                      : "Activities that help travelers fill a day without overplanning."}
                </p>
                <div className="mt-4 space-y-3">
                  {listings.slice(0, 2).map((listing) => (
                    <Link className="block rounded-md bg-white/70 p-3 transition hover:bg-white" href={`/cedar-key/business/${listing.slug}`} key={listing.slug}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-bold text-[#18202a]">{listing.title}</span>
                        <span className={`rounded-full px-2 py-1 text-[11px] font-black uppercase tracking-[0.08em] ${listing.premium ? "bg-[#071827] text-[#f8f3e8]" : "bg-[#efe2c6] text-[#7b5b1f]"}`}>
                          {listing.premium ? "Premium" : "Free"}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[#4f4637]">{listing.summary}</p>
                    </Link>
                  ))}
                </div>
                <Link className="mt-4 inline-flex text-sm font-bold text-[#7b5b1f] underline decoration-[#f0b429] decoration-2 underline-offset-4" href={`/cedar-key/${category}`}>
                  {`View all ${listings.length} ${getCedarKeyCategoryLabel(category)} listings`}
                </Link>
              </article>
            );
          })}
        </div>
      </CedarKeySection>
      <CedarKeyPremiumCta />
    </div>
  );
}
