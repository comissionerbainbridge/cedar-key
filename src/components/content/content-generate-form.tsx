"use client";

import { useActionState } from "react";
import type { ContentActionState } from "@/lib/content/actions";

type ContentGenerateFormProps = {
  action: (
    previousState: ContentActionState,
    formData: FormData,
  ) => Promise<ContentActionState>;
  tripId: string;
};

const initialState: ContentActionState = {};

export function ContentGenerateForm({
  action,
  tripId,
}: ContentGenerateFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="ledger-card rounded-lg p-4"
    >
      <input name="trip_id" type="hidden" value={tripId} />
      <div>
        <p className="ledger-label text-sm font-semibold">
          AI drafts
        </p>
        <h2 className="mt-2 text-xl font-semibold">Generate from this trip.</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Generate the full content package in one pass. Each draft can still be
          edited, copied, or regenerated on its own.
        </p>
      </div>
      <div className="mt-4">
        <button
          className="h-12 w-full rounded-md px-5 text-base font-semibold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
          disabled={pending}
          type="submit"
        >
          {pending ? "Generating..." : "Generate all formats"}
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
