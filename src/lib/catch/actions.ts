"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  assignTripOwnedRecordsToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";
import {
  createCatchEntries,
  deleteCatchEntry,
} from "@/lib/services/catch-entry-service";
import { getTripById } from "@/lib/services/trip-service";
import { createClient } from "@/lib/supabase/server";

export type CatchEntryFormState = {
  error?: string;
  message?: string;
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullableTextValue(value: FormDataEntryValue | null) {
  return typeof value === "string" && value.trim().length ? value.trim() : null;
}

function parsePositiveInteger(value: FormDataEntryValue | null, label: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${label} is required.`);
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${label} must be a positive whole number.`);
  }

  return parsed;
}

function parsePositiveNumber(value: FormDataEntryValue | null, label: string) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${label} must be a positive number.`);
  }

  return parsed;
}

function parseKeepReleaseStatus(value: FormDataEntryValue | null) {
  const allowed = new Set(["kept", "released", "mixed", "unknown"]);
  const parsed = typeof value === "string" ? value : "unknown";

  return (allowed.has(parsed) ? parsed : "unknown") as
    | "kept"
    | "mixed"
    | "released"
    | "unknown";
}

async function getAuthedContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before saving catch records.");
  }

  return { supabase, userId: user.id };
}

export async function createCatchEntriesAction(
  _previousState: CatchEntryFormState,
  formData: FormData,
): Promise<CatchEntryFormState> {
  try {
    const tripId = text(formData, "trip_id");

    if (!tripId) {
      return { error: "Missing trip id." };
    }

    const { supabase, userId } = await getAuthedContext();
    const businessContext = await getActiveBusinessContext(supabase, userId);
    const trip = await getTripById(supabase, userId, tripId);

    if (!trip) {
      return { error: "Trip not found." };
    }

    const speciesValues = formData.getAll("species");
    const customSpeciesValues = formData.getAll("custom_species");
    const quantityValues = formData.getAll("quantity");
    const weightValues = formData.getAll("estimated_weight");
    const lengthValues = formData.getAll("estimated_length_inches");
    const keepReleaseValues = formData.getAll("keep_release_status");
    const baitValues = formData.getAll("bait_used");
    const lureValues = formData.getAll("lure_used");
    const techniqueValues = formData.getAll("gear_or_technique");
    const notesValues = formData.getAll("notes");

    const entries = speciesValues
      .map((speciesValue, index) => {
        const selectedSpecies =
          typeof speciesValue === "string" ? speciesValue.trim() : "";
        const customSpecies = nullableTextValue(customSpeciesValues[index]);
        const species =
          selectedSpecies === "Other" ? customSpecies : selectedSpecies;

        if (!species) {
          return null;
        }

        return {
          bait_used: nullableTextValue(baitValues[index]),
          estimated_weight: parsePositiveNumber(
            weightValues[index],
            "Estimated weight",
          ),
          estimated_length_inches: parsePositiveNumber(
            lengthValues[index],
            "Estimated length",
          ),
          gear_or_technique: nullableTextValue(techniqueValues[index]),
          gear_used: nullableTextValue(techniqueValues[index]),
          keep_release_status: parseKeepReleaseStatus(keepReleaseValues[index]),
          location_privacy_mode: "private_exact" as const,
          lure_used: nullableTextValue(lureValues[index]),
          method: nullableTextValue(techniqueValues[index]),
          notes: nullableTextValue(notesValues[index]),
          quantity: parsePositiveInteger(quantityValues[index], "Count"),
          species,
          trip_id: tripId,
          user_id: userId,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

    if (entries.length === 0) {
      return { error: "Add at least one catch entry." };
    }

    await createCatchEntries(supabase, entries);

    if (businessContext) {
      await assignTripOwnedRecordsToBusiness(supabase, {
        businessId: businessContext.business.id,
        table: "catch_entries",
        tripId,
        userId,
      });
    }

    revalidatePath(`/trips/${tripId}`);
    revalidatePath(`/trips/${tripId}/catch`);
    revalidatePath("/proof-library");

    return {
      message: `${entries.length} catch ${entries.length === 1 ? "entry" : "entries"} saved.`,
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to save catch entries.",
    };
  }
}

export async function deleteCatchEntryAction(formData: FormData) {
  const entryId = text(formData, "entry_id");
  const tripId = text(formData, "trip_id");

  if (!entryId || !tripId) {
    return;
  }

  const { supabase, userId } = await getAuthedContext();
  await deleteCatchEntry(supabase, userId, entryId);

  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/catch`);
  revalidatePath("/proof-library");
  redirect(`/trips/${tripId}/catch`);
}
