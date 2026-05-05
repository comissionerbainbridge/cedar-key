"use client";

import { useActionState } from "react";
import type { Customer } from "@/lib/services/customer-service";
import type { CustomerFormState } from "@/lib/customers/actions";

type CustomerEditFormProps = {
  action: (
    previousState: CustomerFormState,
    formData: FormData,
  ) => Promise<CustomerFormState>;
  customer: Customer;
};

const initialState: CustomerFormState = {};

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

export function CustomerEditForm({ action, customer }: CustomerEditFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="ledger-card rounded-lg p-4"
    >
      <input name="customer_id" type="hidden" value={customer.id} />
      <div>
        <p className="ledger-label text-sm font-semibold">
          Customer record
        </p>
        <h2 className="mt-2 text-xl font-semibold">Contact and notes.</h2>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Name</span>
          <input
            className={`${inputClass} mt-2`}
            defaultValue={customer.display_name}
            name="display_name"
            required
            type="text"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Email</span>
          <input
            className={`${inputClass} mt-2`}
            defaultValue={customer.email ?? ""}
            name="email"
            type="email"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Phone</span>
          <input
            className={`${inputClass} mt-2`}
            defaultValue={customer.phone ?? ""}
            name="phone"
            type="tel"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Notes</span>
          <textarea
            className="mt-2 min-h-28 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            defaultValue={customer.notes ?? ""}
            name="notes"
            placeholder="Preferences, favorite species, family names, follow-up context"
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
        {pending ? "Saving..." : "Save customer"}
      </button>
    </form>
  );
}
