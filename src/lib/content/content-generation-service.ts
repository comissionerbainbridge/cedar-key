import type { SupabaseClient } from "@supabase/supabase-js";
import type { Json, Database } from "../../../supabase/database.types";
import {
  assignOwnedRecordToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";
import {
  createContentAsset,
  type ContentAssetPlatform,
  type ContentAssetType,
} from "@/lib/services/content-asset-service";
import {
  createGeneratedContent,
  type ContentPlatform,
  type ContentType,
} from "@/lib/services/generated-content-service";
import { getBusinessContentProfile } from "@/lib/services/content-profile-service";
import { getCaptainLogForTrip } from "@/lib/services/captain-log-service";
import { getCatchEntriesForTrip } from "@/lib/services/catch-entry-service";
import { getMediaAssetsForTrip } from "@/lib/services/media-service";
import { getProfile } from "@/lib/services/profile-service";
import { getPromptResponsesForTrip } from "@/lib/services/prompt-service";
import { getTripConditionsForTrip } from "@/lib/services/trip-condition-service";
import { getTripById } from "@/lib/services/trip-service";

type Client = SupabaseClient<Database>;

export type GenerationKind =
  | "facebook_post"
  | "instagram_caption"
  | "trip_recap"
  | "followup_message";

type GenerationSpec = {
  contentType: ContentType;
  label: string;
  platform: ContentPlatform;
};

export const GENERATION_SPECS: Record<GenerationKind, GenerationSpec> = {
  facebook_post: {
    contentType: "social_post",
    label: "Facebook post",
    platform: "facebook",
  },
  instagram_caption: {
    contentType: "social_post",
    label: "Instagram caption",
    platform: "instagram",
  },
  trip_recap: {
    contentType: "trip_recap",
    label: "Trip recap",
    platform: "general",
  },
  followup_message: {
    contentType: "followup_message",
    label: "Follow-up message",
    platform: "email",
  },
};

type GenerationContext = {
  business: {
    bookingUrl: string | null;
    businessName: string | null;
    captainName: string | null;
    homePort: string | null;
    brandPersonality: string[];
    contentBoundaries: string[];
    contentGoals: string[];
    defaultMusicTrack: string | null;
    musicStyle: string | null;
    preferredCta: string | null;
    preferredTone: string | null;
    voiceoverTone: string | null;
  };
  customer: {
    displayName: string | null;
  };
  catchEntries: Array<{
    estimatedWeight: number | null;
    estimatedLengthInches: number | null;
    keepReleaseStatus: string;
    baitUsed: string | null;
    gearOrTechnique: string | null;
    lureUsed: string | null;
    method: string | null;
    notes: string | null;
    quantity: number;
    species: string;
  }>;
  captainLog: {
    textNotes: string | null;
  };
  conditions: {
    captainBaitActivity: string | null;
    captainConditionCorrections: string | null;
    captainFishBehavior: string | null;
    captainPatternNotes: string | null;
    captainWaterClarity: string | null;
    captainWindChop: string | null;
    moonPhase: string | null;
    noaaStationName: string | null;
    tideHeightFeet: number | null;
    tideStage: string | null;
    waterTemperatureF: number | null;
    weatherSummary: string | null;
    windDirection: string | null;
    windSpeedMph: number | null;
  } | null;
  media: {
    bestCatchFilename: string | null;
    crewFilename: string | null;
    totalAssets: number;
  };
  promptResponses: Array<{
    category: string | null;
    question: string | null;
    response: string | null;
  }>;
  trip: {
    actualSpecies: string | null;
    launchLocation: string;
    notableMoments: string | null;
    partySize: number | null;
    successSummary: string | null;
    targetSpecies: string | null;
    tripDate: string;
    tripType: string;
    vesselName: string | null;
    weatherNotes: string | null;
    waterNotes: string | null;
  };
};

function joinPresent(parts: Array<null | string | undefined>, separator = ", ") {
  return parts.filter(Boolean).join(separator);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function getBusinessName(context: GenerationContext) {
  return (
    context.business.businessName ||
    context.business.captainName ||
    "our charter"
  );
}

function getSpeciesLine(context: GenerationContext) {
  if (context.catchEntries.length > 0) {
    return context.catchEntries
      .map((entry) => `${entry.quantity} ${entry.species}`)
      .join(", ");
  }

  return (
    context.trip.actualSpecies ||
    context.trip.targetSpecies ||
    "the fish we found"
  );
}

function getCatchDetailLines(context: GenerationContext) {
  return context.catchEntries.map((entry) =>
    [
      `${entry.quantity} ${entry.species}`,
      entry.estimatedWeight ? `${entry.estimatedWeight} lb estimate` : null,
      entry.estimatedLengthInches
        ? `${entry.estimatedLengthInches} in estimate`
        : null,
      entry.keepReleaseStatus !== "unknown" ? entry.keepReleaseStatus : null,
      entry.baitUsed ? `bait: ${entry.baitUsed}` : null,
      entry.lureUsed ? `lure: ${entry.lureUsed}` : null,
      entry.gearOrTechnique,
      entry.notes,
    ]
      .filter(Boolean)
      .join(" - "),
  );
}

async function buildGenerationContext(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const [
    profile,
    trip,
    mediaAssets,
    catchEntries,
    captainLog,
    conditions,
    promptResponses,
  ] = await Promise.all([
    getProfile(supabase, userId),
    getTripById(supabase, userId, tripId),
    getMediaAssetsForTrip(supabase, userId, tripId),
    getCatchEntriesForTrip(supabase, userId, tripId),
    getCaptainLogForTrip(supabase, userId, tripId),
    getTripConditionsForTrip(supabase, userId, tripId),
    getPromptResponsesForTrip(supabase, userId, tripId),
  ]);

  if (!trip) {
    throw new Error("Trip not found.");
  }

  const businessContext = await getActiveBusinessContext(supabase, userId);
  const contentProfile = businessContext
    ? await getBusinessContentProfile(supabase, businessContext.business.id)
    : null;
  const crew = mediaAssets.find((asset) => asset.is_hero);
  const bestCatch = mediaAssets.find((asset) => asset.is_best_shot);

  return {
    business: {
      bookingUrl: profile?.booking_url ?? null,
      brandPersonality: contentProfile?.brand_personality ?? [],
      businessName:
        businessContext?.business.name ?? profile?.business_name ?? null,
      contentBoundaries: contentProfile?.content_boundaries ?? [],
      contentGoals: contentProfile?.content_goals ?? [],
      defaultMusicTrack: contentProfile?.default_music_track ?? null,
      captainName: profile?.captain_name ?? null,
      homePort: profile?.home_port ?? null,
      musicStyle: contentProfile?.music_style ?? null,
      preferredCta:
        contentProfile?.default_call_to_action ?? profile?.preferred_cta ?? null,
      preferredTone: profile?.preferred_tone ?? null,
      voiceoverTone: contentProfile?.voiceover_tone ?? null,
    },
    customer: {
      displayName: trip.customers?.display_name ?? null,
    },
    catchEntries: catchEntries.map((entry) => ({
      baitUsed: entry.bait_used,
      estimatedWeight: entry.estimated_weight,
      estimatedLengthInches: entry.estimated_length_inches,
      gearOrTechnique: entry.gear_or_technique,
      keepReleaseStatus: entry.keep_release_status,
      lureUsed: entry.lure_used,
      method: entry.method,
      notes: entry.notes,
      quantity: entry.quantity,
      species: entry.species,
    })),
    captainLog: {
      textNotes: captainLog?.text_notes ?? null,
    },
    conditions: conditions
      ? {
          captainBaitActivity: conditions.captain_bait_activity,
          captainConditionCorrections:
            conditions.captain_condition_corrections,
          captainFishBehavior: conditions.captain_fish_behavior,
          captainPatternNotes: conditions.captain_pattern_notes,
          captainWaterClarity: conditions.captain_water_clarity,
          captainWindChop: conditions.captain_wind_chop,
          moonPhase: conditions.moon_phase,
          noaaStationName: conditions.noaa_station_name,
          tideHeightFeet: conditions.tide_height_feet,
          tideStage: conditions.tide_stage,
          waterTemperatureF: conditions.water_temperature_f,
          weatherSummary: conditions.weather_summary,
          windDirection: conditions.wind_direction,
          windSpeedMph: conditions.wind_speed_mph,
        }
      : null,
    media: {
      bestCatchFilename: bestCatch?.original_filename ?? null,
      crewFilename: crew?.original_filename ?? null,
      totalAssets: mediaAssets.length,
    },
    promptResponses: promptResponses.map((response) => ({
      category: response.prompt_questions?.category ?? null,
      question: response.prompt_questions?.question_text ?? null,
      response: response.text_response,
    })),
    trip: {
      actualSpecies: trip.actual_species,
      launchLocation: trip.launch_location,
      notableMoments: trip.notable_moments,
      partySize: trip.party_size,
      successSummary: trip.success_summary,
      targetSpecies: trip.target_species,
      tripDate: trip.trip_date,
      tripType: trip.trip_type,
      vesselName: trip.vessels?.name ?? null,
      weatherNotes: trip.weather_notes,
      waterNotes: trip.water_notes,
    },
  } satisfies GenerationContext;
}

function buildSystemPrompt() {
  return [
    "You write authentic content for independent fishing charter captains.",
    "Do not invent catches, sizes, quotes, locations, weather, or customer reactions.",
    "Use only supplied trip facts.",
    "Avoid corporate tourism language.",
    "Keep the tone local, useful, and direct.",
  ].join("\n");
}

function toAssetType(kind: GenerationKind): ContentAssetType {
  if (kind === "followup_message") {
    return "followup_message";
  }

  if (kind === "trip_recap") {
    return "short_script";
  }

  return "caption";
}

function toAssetPlatform(platform: ContentPlatform): ContentAssetPlatform {
  if (platform === "facebook" || platform === "instagram") {
    return platform;
  }

  if (platform === "email" || platform === "sms") {
    return platform;
  }

  return "internal";
}

function buildUserPrompt(kind: GenerationKind, context: GenerationContext) {
  return JSON.stringify(
    {
      task: GENERATION_SPECS[kind].label,
      context,
      requirements: [
        "Use profile and trip context when available.",
        "Mention media only generally; do not describe unseen photo details.",
        "Use a light CTA unless the context strongly supports more.",
      ],
    },
    null,
    2,
  );
}

function mockGenerate(kind: GenerationKind, context: GenerationContext) {
  const businessName = getBusinessName(context);
  const species = getSpeciesLine(context);
  const date = formatDate(context.trip.tripDate);
  const place = joinPresent([
    context.trip.launchLocation,
    context.business.homePort,
  ]);
  const vessel = context.trip.vesselName
    ? ` aboard ${context.trip.vesselName}`
    : "";
  const proofNote =
    context.media.totalAssets > 0
      ? ` We saved ${context.media.totalAssets} proof photo${context.media.totalAssets === 1 ? "" : "s"} from the trip.`
      : "";
  const cta =
    context.business.preferredCta ||
    (context.business.bookingUrl
      ? `If you want a day like this, get on the calendar: ${context.business.bookingUrl}`
      : "Message us when you are ready to get on the water.");
  const success = context.trip.successSummary
    ? ` ${context.trip.successSummary}`
    : "";
  const notable = context.trip.notableMoments
    ? ` Standout moment: ${context.trip.notableMoments}`
    : "";
  const catchDetails = getCatchDetailLines(context);
  const catchRecap =
    catchDetails.length > 0 ? ` Confirmed catch: ${catchDetails.join("; ")}.` : "";
  const captainNote = context.captainLog.textNotes
    ? ` Captain's note: ${context.captainLog.textNotes}`
    : "";
  const conditionNote = context.conditions
    ? joinPresent(
        [
          context.conditions.weatherSummary,
          context.conditions.tideStage
            ? `tide: ${context.conditions.tideStage}`
            : null,
          context.conditions.windSpeedMph
            ? `wind: ${context.conditions.windSpeedMph} mph ${context.conditions.windDirection || ""}`.trim()
            : null,
          context.conditions.captainPatternNotes
            ? `pattern: ${context.conditions.captainPatternNotes}`
            : null,
        ],
        "; ",
      )
    : "";
  const promptNote =
    context.promptResponses.length > 0
      ? ` Extra captain answers: ${context.promptResponses
          .map((response) => response.response)
          .filter(Boolean)
          .join(" ")}`
      : "";

  if (kind === "facebook_post") {
    return [
      `${date} was a solid ${context.trip.tripType.toLowerCase()} out of ${place}${vessel}.`,
      `We were looking for ${context.trip.targetSpecies || species} and put together a good day around ${species}.${catchRecap}${success}${notable}${captainNote}${conditionNote ? ` Conditions: ${conditionNote}.` : ""}${proofNote}`,
      cta,
    ].join("\n\n");
  }

  if (kind === "instagram_caption") {
    return [
      `${context.trip.tripType} out of ${context.trip.launchLocation}: ${species}.`,
      `${catchRecap.trim() || success.trim() || "Good water, good crew, and proof worth saving."}${captainNote}${conditionNote ? ` ${conditionNote}.` : ""}${proofNote}`,
      cta,
    ].join("\n\n");
  }

  if (kind === "trip_recap") {
    return [
      `${businessName} trip recap for ${date}`,
      `Trip type: ${context.trip.tripType}`,
      `Launch: ${context.trip.launchLocation}`,
      context.trip.vesselName ? `Vessel: ${context.trip.vesselName}` : null,
      context.customer.displayName
        ? `Customer: ${context.customer.displayName}`
        : null,
      `Species: ${species}`,
      catchDetails.length > 0 ? `Confirmed catch: ${catchDetails.join("; ")}` : null,
      context.trip.successSummary
        ? `Summary: ${context.trip.successSummary}`
        : null,
      context.trip.notableMoments
        ? `Notable moments: ${context.trip.notableMoments}`
        : null,
      context.trip.weatherNotes ? `Weather: ${context.trip.weatherNotes}` : null,
      context.trip.waterNotes ? `Water: ${context.trip.waterNotes}` : null,
      context.captainLog.textNotes
        ? `Captain's Log: ${context.captainLog.textNotes}`
        : null,
      conditionNote ? `Structured conditions: ${conditionNote}` : null,
      promptNote.trim() ? promptNote.trim() : null,
      `Media saved: ${context.media.totalAssets}`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    context.customer.displayName
      ? `Hi ${context.customer.displayName},`
      : "Hi there,",
    `Thanks again for getting out with ${businessName} on ${date}. I saved the trip notes and proof from the day, especially around ${species}.${catchRecap}${success}`,
    context.captainLog.textNotes
      ? `One note I saved from the trip: ${context.captainLog.textNotes}`
      : null,
    "Really appreciate you choosing us for the trip.",
    cta,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export async function generateTripContent({
  kind,
  supabase,
  userId,
  tripId,
}: {
  kind: GenerationKind;
  supabase: Client;
  tripId: string;
  userId: string;
}) {
  const spec = GENERATION_SPECS[kind];
  const businessContext = await getActiveBusinessContext(supabase, userId);
  const context = await buildGenerationContext(supabase, userId, tripId);
  const provider = process.env.AI_PROVIDER || "mock";
  const body = mockGenerate(kind, context);
  const title = spec.label;

  const content = await createGeneratedContent(supabase, {
    user_id: userId,
    trip_id: tripId,
    customer_id: null,
    content_type: spec.contentType,
    platform: spec.platform,
    status: "generated",
    title,
    body,
    prompt_version: `${provider}:catchledger-v1`,
    generation_context: {
      provider,
      systemPrompt: buildSystemPrompt(),
      userPrompt: buildUserPrompt(kind, context),
      kind,
      context,
    } satisfies Json,
  });

  if (businessContext) {
    await assignOwnedRecordToBusiness(supabase, {
      businessId: businessContext.business.id,
      recordId: content.id,
      table: "generated_content",
      userId,
    });
    await createContentAsset(supabase, {
      approval_status: "draft",
      business_id: businessContext.business.id,
      content_type: toAssetType(kind),
      generated_body: body,
      generated_content_id: content.id,
      generated_title: title,
      platform_target: toAssetPlatform(spec.platform),
      selected_music_style: context.business.musicStyle,
      selected_music_track_id: context.business.defaultMusicTrack,
      selected_template: kind,
      source_booking_id: null,
      source_customer_id: null,
      source_trip_id: tripId,
    });
  }

  const { error } = await supabase
    .from("trips")
    .update({ posting_status: "generated" })
    .eq("id", tripId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  return content;
}
