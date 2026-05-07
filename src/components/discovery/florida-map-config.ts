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
      [30.75, -87.7],
      [30.75, -85.1],
      [30.25, -84.45],
      [29.55, -84.72],
      [29.72, -85.55],
      [30.0, -86.5],
      [30.2, -87.7],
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
      [30.1, -84.15],
      [29.78, -83.55],
      [29.55, -83.0],
      [29.02, -82.75],
      [28.48, -82.82],
      [28.25, -83.1],
      [28.55, -83.75],
      [29.2, -84.0],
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
      [28.45, -82.85],
      [28.22, -82.25],
      [27.85, -82.2],
      [27.45, -82.45],
      [27.35, -82.95],
      [27.72, -83.25],
      [28.18, -83.18],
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
      [27.5, -82.75],
      [27.25, -82.18],
      [26.9, -81.9],
      [26.55, -81.75],
      [26.45, -82.12],
      [26.65, -82.75],
      [27.05, -83.0],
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
      [26.55, -82.1],
      [26.22, -81.62],
      [25.78, -81.05],
      [25.35, -80.75],
      [25.1, -81.1],
      [25.45, -81.85],
      [25.95, -82.25],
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
      [25.28, -80.45],
      [25.05, -80.2],
      [24.65, -80.55],
      [24.42, -81.25],
      [24.45, -82.05],
      [24.72, -82.0],
      [24.95, -81.35],
      [25.28, -80.82],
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
      [30.95, -81.85],
      [30.85, -81.0],
      [30.1, -80.9],
      [29.35, -81.18],
      [29.55, -81.7],
      [30.1, -82.05],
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
      [29.35, -81.35],
      [29.2, -80.6],
      [28.35, -79.95],
      [27.55, -80.12],
      [27.45, -80.78],
      [28.2, -81.35],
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
      [27.4, -80.75],
      [27.05, -79.95],
      [26.25, -79.85],
      [25.25, -80.05],
      [25.45, -80.7],
      [26.25, -81.1],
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
