"use client";

import { useActionState } from "react";
import type { MediaActionState } from "@/lib/media/actions";

type MediaUploadFormProps = {
  action: (
    previousState: MediaActionState,
    formData: FormData,
  ) => Promise<MediaActionState>;
  tripId: string;
};

const initialState: MediaActionState = {};

export function MediaUploadForm({ action, tripId }: MediaUploadFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="ledger-card rounded-lg p-4"
    >
      <input name="trip_id" type="hidden" value={tripId} />
      <div>
        <h2 className="text-xl font-semibold">Trip media</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Upload private proof media for this trip. Photos and videos display
          with signed URLs.
        </p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        <input
          accept="image/*,video/*"
          className="block w-full rounded-md border border-slate-300 bg-white text-base text-slate-700 file:mr-4 file:h-12 file:border-0 file:bg-slate-100 file:px-4 file:font-semibold file:text-slate-700"
          multiple
          name="media"
          required
          type="file"
        />
        <button
          className="h-12 rounded-md px-5 text-base font-semibold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={pending}
          type="submit"
        >
          {pending ? "Uploading..." : "Upload"}
        </button>
      </div>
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
