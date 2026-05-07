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
      [30.95, -87.9],
      [30.95, -84.4],
      [29.65, -84.4],
      [29.45, -85.2],
      [29.45, -87.55],
      [30.0, -87.9],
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
      [30.95, -84.4],
      [30.95, -83.25],
      [29.7, -82.3],
      [28.65, -81.55],
      [28.55, -82.25],
      [28.25, -82.9],
      [29.65, -84.4],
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
      [28.55, -82.25],
      [28.65, -81.55],
      [28.2, -81.35],
      [27.45, -82.25],
      [27.1, -82.8],
      [27.4, -83.15],
      [28.25, -82.9],
    ],
  },
  {
    slug: "sarasota-charlotte-harbor",
    shortName: "Sarasota",
    prizedCatch: "Snook",
    bounds: [
      [26.35, -83.1],
      [27.5, -81.75],
    ],
    polygon: [
      [27.4, -83.15],
      [27.1, -82.8],
      [27.45, -82.25],
      [26.55, -81.85],
      [26.25, -82.25],
      [26.35, -82.95],
      [26.8, -83.15],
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
      [26.25, -82.25],
      [26.35, -82.95],
      [25.2, -82.05],
      [25.55, -81.25],
      [25.15, -80.65],
      [25.9, -80.95],
      [26.55, -81.85],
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
      [25.15, -80.65],
      [24.8, -80.05],
      [24.35, -80.45],
      [24.25, -81.6],
      [24.55, -82.4],
      [25.2, -82.05],
      [25.55, -81.25],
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
      [30.95, -83.25],
      [30.95, -80.15],
      [29.75, -80.15],
      [28.65, -81.55],
      [29.7, -82.3],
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
      [29.75, -80.15],
      [28.65, -81.55],
      [28.2, -81.35],
      [27.45, -82.25],
      [27.3, -80.65],
      [27.45, -79.75],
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
      [27.3, -80.65],
      [27.45, -79.75],
      [25.4, -79.55],
      [24.8, -80.05],
      [25.15, -80.65],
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
