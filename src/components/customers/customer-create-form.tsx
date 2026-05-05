"use client";

import { useActionState } from "react";
import type { CustomerFormState } from "@/lib/customers/actions";

type CustomerCreateFormProps = {
  action: (
    previousState: CustomerFormState,
    formData: FormData,
  ) => Promise<CustomerFormState>;
};

const initialState: CustomerFormState = {};

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

export function CustomerCreateForm({ action }: CustomerCreateFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="ledger-card rounded-lg p-4"
    >
      <div>
        <p className="ledger-label text-sm font-semibold">
          Add customer
        </p>
        <h2 className="mt-2 text-xl font-semibold">
          Save someone before their next trip.
        </h2>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Name</span>
          <input
            className={`${inputClass} mt-2`}
            name="display_name"
            placeholder="Customer name"
            required
            type="text"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Email</span>
          <input
            className={`${inputClass} mt-2`}
            name="email"
            placeholder="name@example.com"
            type="email"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Phone</span>
          <input
            className={`${inputClass} mt-2`}
            name="phone"
            placeholder="(555) 123-4567"
            type="tel"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Quick note
          </span>
          <input
            className={`${inputClass} mt-2`}
            name="notes"
            placeholder="Redfish, repeat guest"
            type="text"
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
        {pending ? "Adding..." : "Add customer"}
      </button>
    </form>
  );
}
