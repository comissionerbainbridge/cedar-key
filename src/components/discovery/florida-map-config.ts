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
      [29.93, -86.0],
      [30.18, -87.35],
    ],
  },
  {
    slug: "big-bend-nature-coast",
    shortName: "Big Bend",
    prizedCatch: "Scallop run",
    bounds: [
      [28.35, -84.1],
      [30.15, -81.55],
    ],
    polygon: [
      [30.9, -84.55],
      [30.9, -83.2],
      [29.72, -82.18],
      [28.65, -81.55],
      [28.48, -82.08],
      [28.42, -82.55],
      [28.6, -82.65],
      [29.2, -83.1],
      [29.75, -84.55],
    ],
  },
  {
    slug: "tampa-bay-west-central",
    shortName: "Tampa Bay",
    prizedCatch: "Tarpon",
    bounds: [
      [27.25, -82.75],
      [28.7, -81.35],
    ],
    polygon: [
      [28.48, -82.08],
      [28.65, -81.55],
      [28.2, -81.35],
      [27.45, -82.1],
      [27.18, -82.35],
      [27.32, -82.55],
      [28.42, -82.55],
    ],
  },
  {
    slug: "sarasota-charlotte-harbor",
    shortName: "Sarasota",
    prizedCatch: "Snook",
    bounds: [
      [26.3, -82.65],
      [27.5, -81.75],
    ],
    polygon: [
      [27.32, -82.55],
      [27.18, -82.35],
      [27.45, -82.1],
      [26.55, -81.85],
      [26.22, -81.95],
      [26.34, -82.15],
      [26.68, -82.3],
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
      [26.22, -81.95],
      [26.34, -82.15],
      [25.55, -81.6],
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
      [24.45, -81.65],
      [25.35, -80.05],
    ],
    polygon: [
      [25.12, -80.58],
      [24.9, -80.28],
      [24.65, -80.45],
      [24.55, -81.05],
      [24.75, -81.55],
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
      [30.8, -81.45],
      [30.35, -81.35],
      [29.75, -81.05],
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
      [29.75, -81.05],
      [28.65, -81.55],
      [28.2, -81.35],
      [27.45, -82.1],
      [27.35, -80.55],
      [27.55, -80.35],
      [28.4, -80.58],
      [29.2, -80.85],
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
      [27.55, -80.35],
      [26.5, -80.15],
      [25.45, -80.2],
      [24.9, -80.28],
      [25.12, -80.58],
      [25.9, -80.95],
      [26.55, -81.85],
      [27.45, -82.1],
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
