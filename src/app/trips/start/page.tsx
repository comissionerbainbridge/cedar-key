import Link from "next/link";
import { StartTripForm } from "@/components/trips/start-trip-form";
import { getCustomers } from "@/lib/services/customer-service";
import { getActiveVessels } from "@/lib/services/vessel-service";
import { createClient } from "@/lib/supabase/server";
import { startLiveTripAction } from "@/lib/trips/actions";

export default async function StartTripPage() {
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
          Live trip
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Start from the boat.</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
          Keep setup short. Once the trip is started, the screen becomes big
          buttons for proof capture.
        </p>
      </section>
      <StartTripForm
        action={startLiveTripAction}
        customers={customers}
        vessels={vessels}
      />
    </div>
  );
}
