export type CedarKeyCategory = "stay" | "eat" | "do";

export const cedarKeyCategoryLabels: Record<CedarKeyCategory, string> = {
  stay: "Stay",
  eat: "Eat",
  do: "Do",
};

export interface CedarKeyListing {
  slug: string;
  category: CedarKeyCategory;
  title: string;
  summary: string;
  neighborhood: string;
  location: string;
  priceLabel: string;
  premium: boolean;
  highlights: readonly string[];
  businessPitch: string;
}
