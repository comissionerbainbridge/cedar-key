import Link from "next/link";
import { TripForm } from "@/components/trips/trip-form";
import { getCustomers } from "@/lib/services/customer-service";
import { getActiveVessels } from "@/lib/services/vessel-service";
import { createClient } from "@/lib/supabase/server";
import { createTripAction } from "@/lib/trips/actions";

export default async function BackfillTripPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [vessels, customers] = await Promise.all([
    getActiveVessels(supabase, user.id),
    getCustomers(supabase, user.id),
  ]);

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <Link className="text-sm font-medium text-cyan-800" href="/trips/new">
          Back to trip options
        </Link>
        <p className="mt-4 ledger-label text-sm font-semibold">
          Past trip
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Enter a trip after the fact.</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
          Use the full form when you are catching up at the dock, at home, or
          from old notes.
        </p>
      </section>
      <TripForm
        action={createTripAction}
        customers={customers}
        mode="create"
        vessels={vessels}
      />
    </div>
  );
}
