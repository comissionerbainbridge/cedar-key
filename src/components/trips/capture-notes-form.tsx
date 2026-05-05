"use client";

import { useActionState } from "react";
import type { CaptainLog } from "@/lib/services/captain-log-service";
import type { TripIntelligenceActionState } from "@/lib/trip-intelligence/actions";

type CaptureNotesFormProps = {
  action: (
    previousState: TripIntelligenceActionState,
    formData: FormData,
  ) => Promise<TripIntelligenceActionState>;
  captainLog: CaptainLog | null;
  tripId: string;
};

const initialState: TripIntelligenceActionState = {};

export function CaptureNotesForm({
  action,
  captainLog,
  tripId,
}: CaptureNotesFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="ledger-card rounded-lg p-4">
      <input name="trip_id" type="hidden" value={tripId} />
      <h2 className="text-xl font-black">Notes</h2>
      <textarea
        className="mt-4 min-h-40 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base leading-7 text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
        defaultValue={captainLog?.text_notes ?? ""}
        name="text_notes"
        placeholder="Fish, customers, tide, bait, moments..."
      />
      {state.error && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.message}
        </p>
      )}
      <button
        className="mt-3 h-14 w-full rounded-md px-5 text-lg font-bold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={pending}
        type="submit"
      >
        {pending ? "Saving..." : "Save notes"}
      </button>
    </form>
  );
}
