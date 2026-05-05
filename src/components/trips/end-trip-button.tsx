"use client";

import { useMemo } from "react";

type EndTripButtonProps = {
  action: (formData: FormData) => Promise<void>;
  tripId: string;
};

export function EndTripButton({ action, tripId }: EndTripButtonProps) {
  const endedTime = useMemo(() => new Date().toTimeString().slice(0, 5), []);

  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("End this trip? You can still edit it afterward.")) {
          event.preventDefault();
        }
      }}
    >
      <input name="trip_id" type="hidden" value={tripId} />
      <input name="ended_time" type="hidden" value={endedTime} />
      <button
        className="h-16 w-full rounded-lg border border-red-300 bg-red-700 px-5 text-xl font-black uppercase tracking-[0.06em] text-white shadow-lg transition hover:bg-red-800"
        type="submit"
      >
        End trip
      </button>
    </form>
  );
}
