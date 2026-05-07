import { notFound } from "next/navigation";
import Link from "next/link";
import { getSpeciesBySlug } from "@/lib/services/discovery-service";
import { createClient } from "@/lib/supabase/server";

export default async function SpeciesDetailPage({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const supabase = await createClient();
  const species = await getSpeciesBySlug(supabase, slug);

  if (!species) {
    notFound();
  }

  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <section className="page-hero">
          <p className="ledger-label text-sm font-semibold">Species</p>
          <h1 className="mt-2 text-4xl font-semibold">{species.common_name}</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            {species.description ||
              "CatchLedger will connect this species to regions, documented captain proof, and bookable charter offerings."}
          </p>
          <Link
            className="btn-primary-ledger mt-4 inline-flex rounded-md px-4 py-2 text-sm font-semibold"
            href={`/regions?species=${species.slug}`}
          >
            Find regions for {species.common_name}
          </Link>
        </section>
        <section className="ledger-card mt-6 rounded-lg p-4">
          <h2 className="text-2xl font-semibold">Discovery foundation</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Species-specific lookup now belongs in Regions so Anglers can combine
            fish, water, charter type, and bookable captain results in one place.
          </p>
        </section>
      </div>
    </main>
  );
}
