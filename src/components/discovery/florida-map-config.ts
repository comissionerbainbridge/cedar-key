export type RegionMapConfig = {
  slug: string;
  shortName: string;
  prizedCatch: string;
  bounds: [[number, number], [number, number]];
  polygon: [number, number][];
};

export const floridaRegionMapConfig: RegionMapConfig[] = [
  {
    slug: "panhandle",
    shortName: "Panhandle",
    prizedCatch: "Bull redfish",
    bounds: [
      [29.75, -87.5],
      [30.95, -84.55],
    ],
    polygon: [
      [30.9, -87.45],
      [30.9, -84.55],
      [29.75, -84.55],
      [29.72, -85.2],
      [29.88, -86.05],
      [30.1, -87.45],
    ],
  },
  {
    slug: "big-bend-nature-coast",
    shortName: "Big Bend",
    prizedCatch: "Scallop run",
    bounds: [
      [28.35, -84.0],
      [30.15, -81.55],
    ],
    polygon: [
      [30.9, -84.55],
      [30.9, -83.2],
      [29.72, -82.18],
      [28.65, -81.55],
      [28.48, -82.08],
      [28.42, -82.72],
      [29.75, -84.55],
    ],
  },
  {
    slug: "tampa-bay-west-central",
    shortName: "Tampa Bay",
    prizedCatch: "Tarpon",
    bounds: [
      [27.25, -82.85],
      [28.7, -81.35],
    ],
    polygon: [
      [28.48, -82.08],
      [28.65, -81.55],
      [28.2, -81.35],
      [27.45, -82.25],
      [27.18, -82.55],
      [27.32, -82.78],
      [28.42, -82.72],
    ],
  },
  {
    slug: "sarasota-charlotte-harbor",
    shortName: "Sarasota",
    prizedCatch: "Snook",
    bounds: [
      [26.3, -82.9],
      [27.5, -81.75],
    ],
    polygon: [
      [27.32, -82.78],
      [27.18, -82.55],
      [27.45, -82.25],
      [26.55, -81.85],
      [26.22, -82.02],
      [26.34, -82.28],
      [26.68, -82.42],
    ],
  },
  {
    slug: "southwest-everglades",
    shortName: "Southwest",
    prizedCatch: "Permit",
    bounds: [
      [25.1, -82.25],
      [26.55, -80.75],
    ],
    polygon: [
      [26.22, -82.02],
      [26.34, -82.28],
      [25.55, -81.8],
      [25.2, -81.1],
      [25.12, -80.58],
      [25.9, -80.95],
      [26.55, -81.85],
    ],
  },
  {
    slug: "florida-keys",
    shortName: "Keys",
    prizedCatch: "Bonefish",
    bounds: [
      [24.35, -81.9],
      [25.35, -80.05],
    ],
    polygon: [
      [25.12, -80.58],
      [24.88, -80.25],
      [24.55, -80.45],
      [24.45, -81.15],
      [24.75, -81.82],
      [25.2, -81.1],
    ],
  },
  {
    slug: "northeast-first-coast",
    shortName: "First Coast",
    prizedCatch: "King mackerel",
    bounds: [
      [29.3, -81.95],
      [30.95, -80.0],
    ],
    polygon: [
      [30.9, -83.2],
      [30.9, -80.05],
      [29.8, -80.05],
      [28.65, -81.55],
      [29.72, -82.18],
    ],
  },
  {
    slug: "space-coast-central-east",
    shortName: "Space Coast",
    prizedCatch: "Cobia",
    bounds: [
      [27.4, -81.55],
      [29.8, -79.95],
    ],
    polygon: [
      [29.8, -80.05],
      [28.65, -81.55],
      [28.2, -81.35],
      [27.45, -82.25],
      [27.35, -80.55],
      [27.55, -80.08],
    ],
  },
  {
    slug: "southeast-gold-coast",
    shortName: "Gold Coast",
    prizedCatch: "Sailfish",
    bounds: [
      [25.25, -81.1],
      [27.4, -79.85],
    ],
    polygon: [
      [27.35, -80.55],
      [27.55, -80.08],
      [25.45, -80.02],
      [24.88, -80.25],
      [25.12, -80.58],
      [25.9, -80.95],
      [26.55, -81.85],
      [27.45, -82.25],
    ],
  },
];

export const commonCharterTypes = [
  "Inshore",
  "Nearshore",
  "Offshore",
  "Backcountry",
  "Flats",
  "Reef / wreck",
  "Family / kids",
  "Half-day",
  "Full-day",
  "Scalloping",
  "Shark",
  "Tarpon",
  "Sight fishing",
  "Fly fishing",
];
