export type DemoProfile = {
  bookingUrl: string;
  businessName: string;
  captainName: string;
  credentials: string;
  homePort: string;
  phone: string;
  preferredCta: string;
  preferredTone: string;
  profileHighlight: string;
  websiteUrl: string;
};

export type DemoVessel = {
  assetKey: string;
  draftInches: number;
  features: string[];
  maxPassengers: number;
  name: string;
  photoPrompt: string;
  purpose: string;
  type: string;
};

export type DemoCustomer = {
  email: string;
  name: string;
  notes: string;
  phone: string;
  slug: string;
};

export type DemoCatch = {
  baitUsed?: string;
  customerSlug?: string;
  estimatedLengthInches?: number;
  estimatedWeightPounds?: number;
  gearOrTechnique?: string;
  keepReleaseStatus: "kept" | "released" | "mixed" | "unknown";
  lureUsed?: string;
  method?: string;
  notes?: string;
  photoAssetKeys?: string[];
  quantity: number;
  species: string;
  verificationStatus:
    | "captain_logged"
    | "customer_submitted"
    | "captain_verified"
    | "rejected"
    | "unverified";
};

export type DemoConditions = {
  aiConditionSummary: string;
  barometricPressure?: number;
  captainBaitActivity: string;
  captainConditionCorrections: string;
  captainCurrentNotes: string;
  captainFishBehavior: string;
  captainPatternNotes: string;
  captainWaterClarity: string;
  captainWindChop: string;
  moonIlluminationPercent: number;
  moonPhase: string;
  nextTideHeightFeet: number;
  nextTideTime: string;
  nextTideType: "high" | "low";
  noaaStationDistanceMiles: number;
  noaaStationId: string;
  noaaStationName: string;
  noaaStationSelectionMethod: "nearest" | "captain_preferred" | "manual";
  previousTideHeightFeet: number;
  previousTideTime: string;
  previousTideType: "high" | "low";
  sunriseTime: string;
  sunsetTime: string;
  tideHeightFeet: number;
  tideStage: string;
  waterTemperatureF?: number;
  weatherSummary: string;
  windDirection: string;
  windSpeedMph: number;
};

export type DemoMediaAsset = {
  assetKey: string;
  contentType: string;
  customerSlugsShown: string[];
  filename: string;
  isBestCatch?: boolean;
  isCrew?: boolean;
  prompt: string;
};

export type DemoGeneratedContentPlan = {
  facebookAngle: string;
  followupAngle: string;
  instagramAngle: string;
  recapAngle: string;
};

export type DemoTaskPlan = {
  customerSlug?: string;
  dueOffsetDays: number;
  notes: string;
  status: "open" | "completed" | "snoozed" | "skipped";
  title: string;
  type:
    | "post_trip"
    | "follow_up_customer"
    | "reuse_trip_proof"
    | "request_testimonial";
};

export type DemoTrip = {
  actualSpecies: string;
  captainLog: string;
  catchEntries: DemoCatch[];
  conditions: DemoConditions;
  contentPlan: DemoGeneratedContentPlan;
  departureTime: string;
  followupStatus: "none" | "due" | "completed" | "skipped";
  generalizedRegion: string;
  guestCustomerSlugs: string[];
  internalNotes: string;
  launchLocation: string;
  media: DemoMediaAsset[];
  notableMoments: string;
  partySize: number;
  postingStatus: "not_started" | "generated" | "posted" | "skipped";
  primaryCustomerSlug: string;
  promptResponses: Array<{
    category:
      | "trip_recap"
      | "fishing_report"
      | "gear_review"
      | "promotion"
      | "conditions";
    question: string;
    response: string;
  }>;
  returnTime: string;
  slug: string;
  successSummary: string;
  targetSpecies: string;
  tasks: DemoTaskPlan[];
  title: string;
  tripDate: string;
  tripType: string;
  waterNotes: string;
  weatherNotes: string;
};

export type DemoCaptain = {
  ageStyle: string;
  assetKey: string;
  brandPersonality: string;
  customers: DemoCustomer[];
  email: string;
  imagePrompt: string;
  password: string;
  profile: DemoProfile;
  serviceSpecialty: string;
  slug: string;
  targetClientProfile: string;
  trips: DemoTrip[];
  vessel: DemoVessel;
};

export type DemoWorld = {
  captains: DemoCaptain[];
  notes: string[];
  version: string;
};
