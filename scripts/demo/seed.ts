import { demoWorld } from "../../demo/content/demo-world";
import type { DemoCatch, DemoTrip } from "../../demo/content/types";
import {
  clearUserAppRows,
  ensureDemoUser,
  getSupabaseAdmin,
  isDirectScript,
  removeDemoStorageForUser,
} from "./shared";

function addDaysIso(date: string, days: number) {
  const value = new Date(`${date}T12:00:00-04:00`);
  value.setDate(value.getDate() + days);
  return value.toISOString();
}

function catchSummary(catches: DemoCatch[]) {
  return catches
    .map((entry) => `${entry.quantity} ${entry.species}`)
    .join(", ");
}

function buildGeneratedBodies(captain: (typeof demoWorld.captains)[number], trip: DemoTrip) {
  const species = catchSummary(trip.catchEntries);
  const bookingLine = captain.profile.bookingUrl
    ? `Book with ${captain.profile.businessName}: ${captain.profile.bookingUrl}`
    : captain.profile.preferredCta;

  return [
    {
      content_type: "social_post" as const,
      platform: "facebook" as const,
      status: trip.postingStatus === "posted" ? "used" as const : "generated" as const,
      title: `Facebook post - ${trip.title}`,
      body: [
        `${trip.title} out of ${trip.launchLocation}.`,
        `${trip.successSummary} Documented catch: ${species}.`,
        `Captain's note: ${trip.captainLog}`,
        bookingLine,
      ].join("\n\n"),
      used_at: trip.postingStatus === "posted" ? addDaysIso(trip.tripDate, 1) : null,
    },
    {
      content_type: "social_post" as const,
      platform: "instagram" as const,
      status: "generated" as const,
      title: `Instagram caption - ${trip.title}`,
      body: [
        `${trip.actualSpecies} around ${trip.generalizedRegion}.`,
        `${trip.contentPlan.instagramAngle}`,
        `#CatchLedger #${captain.profile.homePort.replace(/[^a-zA-Z]/g, "")}`,
      ].join("\n\n"),
      used_at: null,
    },
    {
      content_type: "trip_recap" as const,
      platform: "general" as const,
      status: trip.postingStatus === "posted" ? "used" as const : "edited" as const,
      title: `Trip recap - ${trip.title}`,
      body: [
        `${trip.title}`,
        `Date: ${trip.tripDate}`,
        `Trip type: ${trip.tripType}`,
        `Launch: ${trip.launchLocation}`,
        `Catch: ${species}`,
        `Conditions: ${trip.conditions.weatherSummary} Tide: ${trip.conditions.tideStage}.`,
        `Captain's Log: ${trip.captainLog}`,
        `Follow-up angle: ${trip.contentPlan.followupAngle}`,
      ].join("\n"),
      used_at: trip.postingStatus === "posted" ? addDaysIso(trip.tripDate, 1) : null,
    },
    {
      content_type: "followup_message" as const,
      platform: "email" as const,
      status: "generated" as const,
      title: `Follow-up - ${trip.title}`,
      body: [
        "Hi,",
        `Thanks again for joining ${captain.profile.businessName} for ${trip.title}.`,
        `${trip.successSummary} I saved the notes and proof from the day, including ${species}.`,
        trip.contentPlan.followupAngle,
        captain.profile.preferredCta,
      ].join("\n\n"),
      used_at: null,
    },
  ];
}

async function ensurePromptQuestion(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
  category: DemoTrip["promptResponses"][number]["category"],
  questionText: string,
) {
  const { data: existing, error: existingError } = await supabase
    .from("prompt_questions")
    .select("id")
    .eq("user_id", userId)
    .eq("question_text", questionText)
    .maybeSingle();

  if (existingError) {
    throw new Error(existingError.message);
  }

  if (existing) {
    return existing.id;
  }

  const { data, error } = await supabase
    .from("prompt_questions")
    .insert({
      user_id: userId,
      category,
      question_text: questionText,
      active: true,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data.id;
}

async function seedCaptain(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  captain: (typeof demoWorld.captains)[number],
) {
  const user = await ensureDemoUser(supabase, captain);

  await removeDemoStorageForUser(supabase, user.id);
  await clearUserAppRows(supabase, user.id);

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    captain_name: captain.profile.captainName,
    business_name: captain.profile.businessName,
    home_port: captain.profile.homePort,
    phone: captain.profile.phone,
    website_url: captain.profile.websiteUrl,
    booking_url: captain.profile.bookingUrl,
    preferred_tone: captain.profile.preferredTone,
    preferred_cta: captain.profile.preferredCta,
    profile_highlight: captain.profile.profileHighlight,
    credentials: captain.profile.credentials,
    onboarding_completed_at: new Date().toISOString(),
  });

  if (profileError) {
    throw new Error(profileError.message);
  }

  const { data: vessel, error: vesselError } = await supabase
    .from("vessels")
    .insert({
      user_id: user.id,
      name: captain.vessel.name,
      vessel_type: captain.vessel.type,
      max_passengers: captain.vessel.maxPassengers,
      draft: String(captain.vessel.draftInches),
      purpose: captain.vessel.purpose,
      features: captain.vessel.features,
      is_active: true,
    })
    .select()
    .single();

  if (vesselError) {
    throw new Error(vesselError.message);
  }

  const customerBySlug = new Map<string, string>();

  for (const demoCustomer of captain.customers) {
    const { data: savedCustomer, error } = await supabase
      .from("customers")
      .insert({
        user_id: user.id,
        display_name: demoCustomer.name,
        email: demoCustomer.email,
        phone: demoCustomer.phone,
        notes: demoCustomer.notes,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    customerBySlug.set(demoCustomer.slug, savedCustomer.id);
  }

  for (const trip of captain.trips) {
    const primaryCustomerId = customerBySlug.get(trip.primaryCustomerSlug);

    if (!primaryCustomerId) {
      throw new Error(
        `${captain.slug}/${trip.slug} references unknown primary customer ${trip.primaryCustomerSlug}.`,
      );
    }

    const { data: savedTrip, error } = await supabase
      .from("trips")
      .insert({
        user_id: user.id,
        vessel_id: vessel.id,
        customer_id: primaryCustomerId,
        trip_date: trip.tripDate,
        launch_location: trip.launchLocation,
        trip_type: trip.tripType,
        party_size: trip.partySize,
        target_species: trip.targetSpecies,
        actual_species: trip.actualSpecies,
        success_summary: `${trip.title}: ${trip.successSummary}`,
        notable_moments: trip.notableMoments,
        weather_notes: trip.weatherNotes,
        water_notes: trip.waterNotes,
        tide_notes: `${trip.conditions.tideStage}; previous ${trip.conditions.previousTideType} ${trip.conditions.previousTideTime}; next ${trip.conditions.nextTideType} ${trip.conditions.nextTideTime}`,
        internal_notes: [
          trip.internalNotes,
          trip.guestCustomerSlugs.length > 0
            ? `Demo guests: ${trip.guestCustomerSlugs
                .map(
                  (slug) =>
                    captain.customers.find((customer) => customer.slug === slug)
                      ?.name,
                )
                .filter(Boolean)
                .join(", ")}`
            : null,
        ]
          .filter(Boolean)
          .join("\n\n"),
        departure_time: trip.departureTime,
        return_time: trip.returnTime,
        posting_status: trip.postingStatus,
        followup_status: trip.followupStatus,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    const { error: logError } = await supabase.from("captain_logs").insert({
      user_id: user.id,
      trip_id: savedTrip.id,
      text_notes: trip.captainLog,
      ai_summary: `${trip.contentPlan.recapAngle} ${trip.conditions.aiConditionSummary}`,
    });

    if (logError) {
      throw new Error(logError.message);
    }

    const { error: conditionsError } = await supabase
      .from("trip_conditions")
      .insert({
        user_id: user.id,
        trip_id: savedTrip.id,
        noaa_station_id: trip.conditions.noaaStationId,
        noaa_station_name: trip.conditions.noaaStationName,
        noaa_station_distance_miles: trip.conditions.noaaStationDistanceMiles,
        noaa_station_selection_method:
          trip.conditions.noaaStationSelectionMethod,
        tide_stage: trip.conditions.tideStage,
        tide_height_feet: trip.conditions.tideHeightFeet,
        previous_tide_type: trip.conditions.previousTideType,
        previous_tide_time: trip.conditions.previousTideTime,
        previous_tide_height_feet: trip.conditions.previousTideHeightFeet,
        next_tide_type: trip.conditions.nextTideType,
        next_tide_time: trip.conditions.nextTideTime,
        next_tide_height_feet: trip.conditions.nextTideHeightFeet,
        sunrise_time: trip.conditions.sunriseTime,
        sunset_time: trip.conditions.sunsetTime,
        moon_phase: trip.conditions.moonPhase,
        moon_illumination_percent: trip.conditions.moonIlluminationPercent,
        wind_speed_mph: trip.conditions.windSpeedMph,
        wind_direction: trip.conditions.windDirection,
        weather_summary: trip.conditions.weatherSummary,
        water_temperature_f: trip.conditions.waterTemperatureF,
        barometric_pressure: trip.conditions.barometricPressure,
        captain_water_clarity: trip.conditions.captainWaterClarity,
        captain_wind_chop: trip.conditions.captainWindChop,
        captain_bait_activity: trip.conditions.captainBaitActivity,
        captain_fish_behavior: trip.conditions.captainFishBehavior,
        captain_current_notes: trip.conditions.captainCurrentNotes,
        captain_condition_corrections:
          trip.conditions.captainConditionCorrections,
        captain_pattern_notes: trip.conditions.captainPatternNotes,
        ai_condition_summary: trip.conditions.aiConditionSummary,
      });

    if (conditionsError) {
      throw new Error(conditionsError.message);
    }

    for (const catchEntry of trip.catchEntries) {
      const catchCustomerId = catchEntry.customerSlug
        ? customerBySlug.get(catchEntry.customerSlug)
        : null;

      const { error: catchError } = await supabase.from("catch_entries").insert({
        user_id: user.id,
        trip_id: savedTrip.id,
        customer_id: catchCustomerId,
        species: catchEntry.species,
        quantity: catchEntry.quantity,
        estimated_weight: catchEntry.estimatedWeightPounds ?? null,
        estimated_length_inches: catchEntry.estimatedLengthInches ?? null,
        gear_or_technique: catchEntry.gearOrTechnique ?? null,
        bait_used: catchEntry.baitUsed ?? null,
        lure_used: catchEntry.lureUsed ?? null,
        gear_used: catchEntry.gearOrTechnique ?? null,
        method: catchEntry.method ?? null,
        keep_release_status: catchEntry.keepReleaseStatus,
        notes: catchEntry.notes ?? null,
        location_privacy_mode: "generalized_region",
        generalized_region: trip.generalizedRegion,
        verification_status: catchEntry.verificationStatus,
      });

      if (catchError) {
        throw new Error(catchError.message);
      }
    }

    for (const promptResponse of trip.promptResponses) {
      const promptQuestionId = await ensurePromptQuestion(
        supabase,
        user.id,
        promptResponse.category,
        promptResponse.question,
      );

      const { error: promptError } = await supabase
        .from("prompt_responses")
        .insert({
          user_id: user.id,
          trip_id: savedTrip.id,
          prompt_question_id: promptQuestionId,
          response_type: "text",
          text_response: promptResponse.response,
          transcript: null,
        });

      if (promptError) {
        throw new Error(promptError.message);
      }
    }

    for (const content of buildGeneratedBodies(captain, trip)) {
      const { error: contentError } = await supabase
        .from("generated_content")
        .insert({
          user_id: user.id,
          trip_id: savedTrip.id,
          customer_id: primaryCustomerId,
          content_type: content.content_type,
          platform: content.platform,
          status: content.status,
          title: content.title,
          body: content.body,
          prompt_version: "demo:catchledger-v1",
          generation_context: {
            captainSlug: captain.slug,
            contentPlan: trip.contentPlan,
            demo: true,
            tripSlug: trip.slug,
          },
          used_at: content.used_at,
        });

      if (contentError) {
        throw new Error(contentError.message);
      }
    }

    for (const task of trip.tasks) {
      const taskCustomerId = task.customerSlug
        ? customerBySlug.get(task.customerSlug)
        : primaryCustomerId;
      const dueAt = addDaysIso(trip.tripDate, task.dueOffsetDays);

      const { error: taskError } = await supabase.from("tasks").insert({
        user_id: user.id,
        trip_id: savedTrip.id,
        customer_id: taskCustomerId,
        task_type: task.type,
        status: task.status,
        title: task.title,
        notes: task.notes,
        due_at: dueAt,
        snoozed_until:
          task.status === "snoozed"
            ? addDaysIso(trip.tripDate, task.dueOffsetDays + 7)
            : null,
        completed_at:
          task.status === "completed"
            ? addDaysIso(trip.tripDate, Math.max(1, task.dueOffsetDays))
            : null,
      });

      if (taskError) {
        throw new Error(taskError.message);
      }
    }
  }

  return {
    captain: captain.profile.captainName,
    customers: captain.customers.length,
    trips: captain.trips.length,
    userId: user.id,
    vessel: captain.vessel.name,
  };
}

export async function seedDemo() {
  const supabase = getSupabaseAdmin();
  const results = [];

  for (const captain of demoWorld.captains) {
    results.push(await seedCaptain(supabase, captain));
  }

  console.table(results);
  console.log(`Seeded CatchLedger demo world ${demoWorld.version}.`);
}

if (isDirectScript(import.meta.url)) {
  seedDemo().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
