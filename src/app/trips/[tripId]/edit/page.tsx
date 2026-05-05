import Link from "next/link";
import { notFound } from "next/navigation";
import { TripForm } from "@/components/trips/trip-form";
import { getCustomers } from "@/lib/services/customer-service";
import { getTripById } from "@/lib/services/trip-service";
import { getActiveVessels } from "@/lib/services/vessel-service";
import { createClient } from "@/lib/supabase/server";
import { updateTripAction } from "@/lib/trips/actions";

type EditTripPageProps = {
  params: Promise<{ tripId: string }>;
};

export default async function EditTripPage({ params }: EditTripPageProps) {
  const { tripId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [trip, vessels, customers] = await Promise.all([
    getTripById(supabase, user.id, tripId),
    getActiveVessels(supabase, user.id),
    getCustomers(supabase, user.id),
  ]);

  if (!trip) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <Link className="text-sm font-medium text-cyan-800" href={`/trips/${trip.id}`}>
          Back to trip
        </Link>
        <p className="mt-4 ledger-label text-sm font-semibold">
          Edit trip
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Update trip record.</h1>
      </section>
      <TripForm
        action={updateTripAction}
        customers={customers}
        mode="edit"
        trip={trip}
        vessels={vessels}
      />
    </div>
  );
}
