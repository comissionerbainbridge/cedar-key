"use client";

import { useActionState } from "react";
import type { CrewFormState } from "@/lib/crew/actions";
import type { CrewMember } from "@/lib/services/crew-service";

const initialState: CrewFormState = {};
const inputClass =
  "h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

export function CrewManagement({
  action,
  crew,
  updateStatusAction,
}: Readonly<{
  action: (
    previousState: CrewFormState,
    formData: FormData,
  ) => Promise<CrewFormState>;
  crew: CrewMember[];
  updateStatusAction: (formData: FormData) => Promise<void>;
}>) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <div className="space-y-6">
      <form action={formAction} className="ledger-card rounded-lg p-4">
        <p className="ledger-label text-sm font-semibold">Invite crew</p>
        <h2 className="mt-2 text-xl font-semibold">
          Invite a first mate to help document trips.
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          First Mate accounts are free crew contributor accounts connected to
          your business subscription. Crew can add photos, catch records, notes,
          and voice logs once their account is linked.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input className={inputClass} name="invited_name" placeholder="First mate name" />
          <input className={inputClass} name="invited_email" placeholder="email@example.com" type="email" />
          <input className={inputClass} name="invited_phone" placeholder="Phone optional" type="tel" />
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
          className="btn-primary-ledger mt-4 h-11 rounded-md px-4 text-sm font-semibold disabled:bg-slate-400"
          disabled={pending}
        >
          {pending ? "Creating..." : "Invite First Mate"}
        </button>
      </form>

      <section className="ledger-card rounded-lg p-4">
        <p className="ledger-label text-sm font-semibold">Crew list</p>
        {crew.length === 0 ? (
          <p className="mt-4 rounded-md bg-slate-50 p-4 text-sm text-slate-600">
            No first mates invited yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-200">
            {crew.map((member) => (
              <div
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                key={member.id}
              >
                <div>
                  <p className="font-semibold text-slate-950">
                    {member.invited_name || member.invited_email || "First mate"}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {member.invited_email || member.user_id || "Linked account"}
                  </p>
                  <p className="mt-2 inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-slate-600">
                    {member.status}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["active", "suspended", "removed"] as const).map((status) => (
                    <form action={updateStatusAction} key={status}>
                      <input name="member_id" type="hidden" value={member.id} />
                      <input name="status" type="hidden" value={status} />
                      <button className="h-9 rounded-md border border-slate-300 bg-white px-3 text-xs font-bold uppercase tracking-[0.08em] text-slate-700 transition hover:border-cyan-700 hover:text-cyan-800">
                        {status}
                      </button>
                    </form>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
