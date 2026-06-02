import { CedarKeyCategoryTabs } from "./cedar-key-category-tabs";
import { CedarKeyHero } from "./cedar-key-hero";
import { CedarKeyListingCard } from "./cedar-key-listing-card";
import { CedarKeyPremiumCta } from "./cedar-key-premium-cta";
import { CedarKeySection } from "./cedar-key-section";
import { getCedarKeyCategoryCopy, getCedarKeyListingsByCategory, cedarKeyTown } from "@/lib/cedar-key";
import type { CedarKeyCategory } from "@/lib/cedar-key";

export function CedarKeyCategoryPage({ category }: Readonly<{ category: CedarKeyCategory }>) {
  const listings = getCedarKeyListingsByCategory(category);
  const copy = getCedarKeyCategoryCopy(category);

  return (
    <div className="space-y-6">
      <CedarKeyHero
        body={copy.description}
        eyebrow={`Cedar Key / ${copy.title}`}
        stats={cedarKeyTown.heroStats}
        title={copy.title}
      />
      <CedarKeyCategoryTabs active={category} />
      <CedarKeySection eyebrow="Listings" title={`${copy.title} on the Cedar Key guide`} description="Premium listings and free listings share the same polished presentation, so travelers can browse by intent instead of by sponsorship level.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => (
            <CedarKeyListingCard key={listing.slug} listing={listing} />
          ))}
        </div>
      </CedarKeySection>
      <CedarKeyPremiumCta />
    </div>
  );
}
