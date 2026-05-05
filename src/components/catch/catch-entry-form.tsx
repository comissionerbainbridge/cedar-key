"use client";

import { useActionState, useState } from "react";
import { COMMON_SPECIES } from "@/lib/catch/species";
import type { CatchEntryFormState } from "@/lib/catch/actions";

type CatchEntryFormProps = {
  action: (
    previousState: CatchEntryFormState,
    formData: FormData,
  ) => Promise<CatchEntryFormState>;
  tripId: string;
};

const initialState: CatchEntryFormState = {};

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

const textareaClass =
  "min-h-20 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function CatchRow({
  index,
  rowId,
  canRemove,
  onRemove,
}: {
  canRemove: boolean;
  index: number;
  rowId: string;
  onRemove: () => void;
}) {
  return (
    <fieldset className="ledger-card rounded-lg p-4">
      <input name="catch_row_id" type="hidden" value={rowId} />
      <div className="flex items-center justify-between gap-3">
        <legend className="ledger-label text-sm font-semibold">
          Catch {index + 1}
        </legend>
        {canRemove && (
          <button
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"
            onClick={onRemove}
            type="button"
          >
            Remove
          </button>
        )}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Species</span>
          <select className={`${inputClass} mt-2`} name="species" required>
            <option value="">Select species</option>
            {COMMON_SPECIES.map((species) => (
              <option key={species} value={species}>
                {species}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Custom species
          </span>
          <input
            className={`${inputClass} mt-2`}
            name="custom_species"
            placeholder="Only if Other"
            type="text"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Count</span>
          <input
            className={`${inputClass} mt-2`}
            min={1}
            name="quantity"
            placeholder="3"
            required
            type="number"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Weight, optional
          </span>
          <input
            className={`${inputClass} mt-2`}
            min="0"
            name="estimated_weight"
            placeholder="lbs"
            step="0.1"
            type="number"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Length, optional
          </span>
          <input
            className={`${inputClass} mt-2`}
            min="0"
            name="estimated_length_inches"
            placeholder="inches"
            step="0.1"
            type="number"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Kept/released
          </span>
          <select className={`${inputClass} mt-2`} name="keep_release_status">
            <option value="unknown">Unknown</option>
            <option value="released">Released</option>
            <option value="kept">Kept</option>
            <option value="mixed">Mixed</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Bait, optional
          </span>
          <input
            className={`${inputClass} mt-2`}
            name="bait_used"
            placeholder="Live shrimp, pinfish"
            type="text"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Lure, optional
          </span>
          <input
            className={`${inputClass} mt-2`}
            name="lure_used"
            placeholder="Topwater, jig, spoon"
            type="text"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">
            Gear or technique, optional
          </span>
          <input
            className={`${inputClass} mt-2`}
            name="gear_or_technique"
            placeholder="Live shrimp under cork, topwater, trolling"
            type="text"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">
            Notes, optional
          </span>
          <textarea
            className={`${textareaClass} mt-2`}
            name="notes"
            placeholder="Slot fish, released, personal best, bite window"
          />
        </label>
        <label className="block rounded-md border border-dashed border-slate-300 bg-white/45 p-4 sm:col-span-2">
          <span className="text-sm font-semibold text-slate-700">
            Documented catch photos
          </span>
          <span className="mt-2 block text-sm leading-6 text-slate-600">
            For official entry consideration, add at least two photos: one of
            the angler holding the fish and one of the fish against a tape
            measure, yardstick, or similar measuring device. Additional photos
            are encouraged.
          </span>
          <input
            accept="image/*"
            capture="environment"
            className="mt-3 block w-full text-sm text-slate-700 file:mr-3 file:h-10 file:rounded-md file:border-0 file:bg-slate-950 file:px-4 file:text-sm file:font-semibold file:text-white"
            multiple
            name={`catch_photos_${rowId}`}
            type="file"
          />
        </label>
      </div>
    </fieldset>
  );
}

export function CatchEntryForm({ action, tripId }: CatchEntryFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [rows, setRows] = useState([crypto.randomUUID()]);

  return (
    <form action={formAction} className="space-y-4">
      <input name="trip_id" type="hidden" value={tripId} />

      {rows.map((rowId, index) => (
        <CatchRow
          canRemove={rows.length > 1}
          index={index}
          key={rowId}
          rowId={rowId}
          onRemove={() =>
            setRows((currentRows) =>
              currentRows.filter((currentRowId) => currentRowId !== rowId),
            )
          }
        />
      ))}

      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.message}
        </p>
      )}

      <div className="sticky bottom-0 -mx-4 flex flex-col gap-3 border-t border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:flex-row sm:border-0 sm:bg-transparent sm:px-0">
        <button
          className="h-12 rounded-md px-5 text-base font-semibold btn-secondary-ledger"
          onClick={() => setRows((currentRows) => [...currentRows, crypto.randomUUID()])}
          type="button"
        >
          Add another species
        </button>
        <button
          className="h-12 rounded-md px-5 text-base font-semibold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={pending}
          type="submit"
        >
          {pending ? "Saving..." : "Save catch"}
        </button>
        <a
          className="flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold btn-secondary-ledger"
          href={`/trips/${tripId}`}
        >
          Cancel
        </a>
      </div>
    </form>
  );
}
