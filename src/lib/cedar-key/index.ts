import { cedarKeyListings } from "./demo-listings";
import { cedarKeyCategoryLabels, type CedarKeyCategory, type CedarKeyListing } from "./types";
import { cedarKeyTown } from "./town-config";

export { cedarKeyTown } from "./town-config";
export { cedarKeyListings } from "./demo-listings";
export { cedarKeyCategoryLabels } from "./types";
export type { CedarKeyCategory, CedarKeyListing } from "./types";

export const cedarKeyCategories: readonly CedarKeyCategory[] = ["stay", "eat", "do"];

export function getCedarKeyListingsByCategory(category: CedarKeyCategory): CedarKeyListing[] {
  return cedarKeyListings.filter((listing) => listing.category === category);
}

export function getCedarKeyListingBySlug(slug: string): CedarKeyListing | undefined {
  return cedarKeyListings.find((listing) => listing.slug === slug);
}

export function getCedarKeyPremiumListings(): CedarKeyListing[] {
  return cedarKeyListings.filter((listing) => listing.premium);
}

export function getCedarKeyCategoryLabel(category: CedarKeyCategory): string {
  return cedarKeyCategoryLabels[category];
}

export function getCedarKeyCategoryCopy(category: CedarKeyCategory) {
  return cedarKeyTown.categoryCopy[category];
}
