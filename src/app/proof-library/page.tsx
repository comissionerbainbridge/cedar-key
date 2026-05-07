import { ProofCard } from "@/components/proof/proof-card";
import { ProofFilters } from "@/components/proof/proof-filters";
import Link from "next/link";
import {
  getProofLibraryTrips,
  type ProofFilters as ProofFilterValues,
} from "@/lib/proof/proof-library-service";
import { getActiveVessels } from "@/lib/services/vessel-service";
import { createClient } from "@/lib/supabase/server";

type ProofLibraryPageProps = {
  searchParams: Promise<{
    dateFrom?: string;
    dateTo?: string;
    generated?: ProofFilterValues["hasGeneratedContent"];
    hero?: ProofFilterValues["hasHeroImage"];
    posted?: ProofFilterValues["postedStatus"];
    species?: string;
    tripType?: string;
    vessel?: string;
  }>;
};

export default async function ProofLibraryPage({
  searchParams,
}: ProofLibraryPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [vessels, trips] = await Promise.all([
    getActiveVessels(supabase, user.id),
    getProofLibraryTrips(supabase, user.id, {
      dateFrom: params.dateFrom,
      dateTo: params.dateTo,
      hasGeneratedContent: params.generated || "all",
      hasHeroImage: params.hero || "all",
      postedStatus: params.posted || "all",
      species: params.species,
      tripType: params.tripType,
      vesselId: params.vessel,
    }),
  ]);

  return (
    <div className="space-y-6">
      <section className="page-hero flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="ledger-label text-sm font-semibold">
            Ledger
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            Trips, proof, and content drafts.
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
            Search the records that power customer history, media proof,
            generated drafts, and published captain activity.
          </p>
        </div>
        <Link
          className="flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold btn-primary-ledger"
          href="/trips/new"
        >
          New trip
        </Link>
      </section>

      <ProofFilters searchParams={params} vessels={vessels} />

      {trips.length === 0 ? (
        <section className="ledger-card rounded-lg border-dashed p-6 text-center">
          <h2 className="text-xl font-semibold">No matching proof yet.</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Adjust filters or log more trips with media, catch details, and
            generated drafts.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {trips.map((trip) => (
            <ProofCard key={trip.id} trip={trip} />
          ))}
        </section>
      )}
    </div>
  );
}
