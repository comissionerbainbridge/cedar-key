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
      [29.45, -87.7],
      [30.95, -84.45],
    ],
    polygon: [
      [30.9, -87.85],
      [30.9, -84.82],
      [30.35, -84.38],
      [29.75, -84.72],
      [29.55, -85.45],
      [29.75, -86.65],
      [30.12, -87.85],
    ],
  },
  {
    slug: "big-bend-nature-coast",
    shortName: "Big Bend",
    prizedCatch: "Scallop run",
    bounds: [
      [28.25, -84.15],
      [30.1, -82.0],
    ],
    polygon: [
      [30.35, -84.38],
      [29.75, -84.72],
      [29.55, -85.45],
      [28.38, -83.65],
      [27.98, -83.08],
      [28.15, -82.28],
      [29.35, -82.28],
      [30.35, -84.38],
    ],
  },
  {
    slug: "tampa-bay-west-central",
    shortName: "Tampa Bay",
    prizedCatch: "Tarpon",
    bounds: [
      [27.35, -83.25],
      [28.45, -82.05],
    ],
    polygon: [
      [27.98, -83.08],
      [28.15, -82.28],
      [27.48, -82.28],
      [27.18, -82.62],
      [27.38, -83.18],
      [27.9, -83.34],
      [27.98, -83.08],
    ],
  },
  {
    slug: "sarasota-charlotte-harbor",
    shortName: "Sarasota",
    prizedCatch: "Snook",
    bounds: [
      [26.45, -83.0],
      [27.5, -81.75],
    ],
    polygon: [
      [27.18, -82.62],
      [27.48, -82.28],
      [26.72, -81.96],
      [26.32, -82.1],
      [26.42, -82.8],
      [26.86, -83.05],
      [27.38, -83.18],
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
      [26.32, -82.1],
      [26.72, -81.96],
      [25.78, -80.92],
      [25.18, -80.72],
      [24.98, -81.08],
      [25.42, -81.92],
      [26.42, -82.8],
    ],
  },
  {
    slug: "florida-keys",
    shortName: "Keys",
    prizedCatch: "Bonefish",
    bounds: [
      [24.35, -82.05],
      [25.35, -80.05],
    ],
    polygon: [
      [25.18, -80.72],
      [24.9, -80.22],
      [24.52, -80.42],
      [24.34, -81.2],
      [24.42, -82.08],
      [24.74, -82.08],
      [25.0, -81.35],
      [25.18, -80.72],
    ],
  },
  {
    slug: "northeast-first-coast",
    shortName: "First Coast",
    prizedCatch: "King mackerel",
    bounds: [
      [29.35, -82.05],
      [30.95, -80.9],
    ],
    polygon: [
      [31.05, -82.1],
      [30.95, -80.75],
      [29.34, -80.75],
      [29.14, -81.22],
      [29.35, -82.28],
      [30.35, -84.38],
    ],
  },
  {
    slug: "space-coast-central-east",
    shortName: "Space Coast",
    prizedCatch: "Cobia",
    bounds: [
      [27.45, -81.55],
      [29.35, -79.95],
    ],
    polygon: [
      [29.34, -80.75],
      [29.14, -81.22],
      [27.3, -80.82],
      [27.1, -80.02],
      [28.25, -79.7],
      [29.34, -80.75],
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
      [27.3, -80.82],
      [27.1, -80.02],
      [25.58, -79.72],
      [24.9, -80.22],
      [25.18, -80.72],
      [25.78, -80.92],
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
