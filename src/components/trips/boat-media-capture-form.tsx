"use client";

import { useActionState } from "react";
import type { MediaActionState } from "@/lib/media/actions";

type BoatMediaCaptureFormProps = {
  action: (
    previousState: MediaActionState,
    formData: FormData,
  ) => Promise<MediaActionState>;
  tripId: string;
};

const initialState: MediaActionState = {};

export function BoatMediaCaptureForm({
  action,
  tripId,
}: BoatMediaCaptureFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="ledger-card rounded-lg p-4">
      <input name="trip_id" type="hidden" value={tripId} />
      <label className="block">
        <span className="text-xl font-black text-slate-950">Add proof</span>
        <input
          accept="image/*,video/*"
          capture="environment"
          className="mt-3 block w-full rounded-md border border-slate-300 bg-white text-base text-slate-700 file:mr-4 file:h-14 file:border-0 file:bg-[#071827] file:px-5 file:text-base file:font-bold file:text-[#f0b429]"
          multiple
          name="media"
          required
          type="file"
        />
      </label>
      <button
        className="mt-3 h-14 w-full rounded-md px-5 text-lg font-bold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={pending}
        type="submit"
      >
        {pending ? "Saving..." : "Save photo / video"}
      </button>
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
    </form>
  );
}
