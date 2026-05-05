"use client";

import { useActionState } from "react";
import type { TaskFormState } from "@/lib/tasks/actions";
import type { TripWithRelations } from "@/lib/services/trip-service";

type TaskCreateFormProps = {
  action: (
    previousState: TaskFormState,
    formData: FormData,
  ) => Promise<TaskFormState>;
  trips: TripWithRelations[];
};

const initialState: TaskFormState = {};

export function TaskCreateForm({ action, trips }: TaskCreateFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="ledger-card rounded-lg p-4"
    >
      <div>
        <p className="ledger-label text-sm font-semibold">
          New reminder
        </p>
        <h2 className="mt-2 text-xl font-semibold">Create a simple task.</h2>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Title</span>
          <input
            className="mt-2 h-12 w-full rounded-md border border-slate-300 px-3 text-base outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            name="title"
            placeholder="Follow up with Saturday crew"
            required
            type="text"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Type</span>
          <select
            className="mt-2 h-12 w-full rounded-md border border-slate-300 px-3 text-base outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            name="task_type"
            required
          >
            <option value="post_trip">Post trip</option>
            <option value="follow_up_customer">Follow up customer</option>
            <option value="reuse_trip_proof">Reuse trip proof</option>
            <option value="request_testimonial">Request testimonial</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Due</span>
          <input
            className="mt-2 h-12 w-full rounded-md border border-slate-300 px-3 text-base outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            name="due_at"
            type="datetime-local"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Linked trip</span>
          <select
            className="mt-2 h-12 w-full rounded-md border border-slate-300 px-3 text-base outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            name="trip_id"
          >
            <option value="">No linked trip</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.trip_date} - {trip.trip_type} from {trip.launch_location}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Notes</span>
          <textarea
            className="mt-2 min-h-24 w-full rounded-md border border-slate-300 px-3 py-3 text-base outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            name="notes"
            placeholder="What needs to happen?"
          />
        </label>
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
      <button
        className="mt-4 h-12 w-full rounded-md px-5 text-base font-semibold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
        disabled={pending}
        type="submit"
      >
        {pending ? "Creating..." : "Create reminder"}
      </button>
    </form>
  );
}
