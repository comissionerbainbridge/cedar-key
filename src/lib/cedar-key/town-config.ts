import type { CedarKeyCategory } from "./types";

export const cedarKeyTown = {
  name: "Cedar Key",
  slug: "cedar-key",
  shortLabel: "Cedar Key guide",
  heroEyebrow: "Premium small-town visitor guide",
  heroTitle: "Plan Cedar Key like a local and advertise it like a pro.",
  heroBody:
    "The Cedar Key guide separates stay, eat, and do listings into a polished public directory with free and premium placements, making it easy for travelers to browse and for businesses to understand the upgrade path.",
  heroStats: [
    { label: "Listings", value: "9 demo businesses" },
    { label: "Premium slots", value: "3 polished upgrades" },
    { label: "Audience", value: "Mobile-first travelers" },
  ],
  categoryCopy: {
    stay: {
      title: "Where to stay",
      description: "Island stays with clean visuals, a clear booking angle, and enough detail to feel welcoming.",
    },
    eat: {
      title: "Where to eat",
      description: "Restaurants and cafés that make Cedar Key feel easy to explore and easy to recommend.",
    },
    do: {
      title: "What to do",
      description: "Activities and simple experiences that help visitors fill a day without overplanning.",
    },
  } satisfies Record<CedarKeyCategory, { title: string; description: string }>,
  businessBenefits: [
    "Premium cards are visually distinct and easy to scan.",
    "Free cards still look polished enough to build trust.",
    "Every listing routes into a detail page with upgrade messaging.",
  ],
  businessPromise:
    "The same layout can be cloned for another town by swapping the config and listing data.",
  launchChecklist: [
    "Public routes are standalone and do not depend on the authenticated app shell.",
    "Stay, eat, and do are clearly separated.",
    "The premium/free distinction is visible on both cards and detail pages.",
  ],
} as const;
