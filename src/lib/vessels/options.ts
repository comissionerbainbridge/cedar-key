export const VESSEL_TYPE_OPTIONS = [
  "Bay boat",
  "Center console",
  "Flats boat",
  "Skiff",
  "Pontoon",
  "Catamaran",
  "Offshore sportfisher",
  "Deck boat",
  "Airboat",
  "Other",
];

export const MAX_PASSENGER_OPTIONS = Array.from(
  { length: 30 },
  (_, index) => index + 1,
);

export const DRAFT_INCH_OPTIONS = Array.from(
  { length: 36 },
  (_, index) => index + 1,
);
