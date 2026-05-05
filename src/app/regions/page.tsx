import Link from "next/link";
import { getActiveRegions } from "@/lib/services/taxonomy-service";
import { createClient } from "@/lib/supabase/server";

export default async function RegionsPage() {
  const supabase = await createClient();
  const regions = await getActiveRegions(supabase);

  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <header className="page-hero">
          <p className="ledger-label text-sm font-semibold">Regions</p>
          <h1 className="mt-2 text-4xl font-semibold">
            Find charter proof by water.
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            Browse regional fishing areas, common species, claimed CatchLedger
            businesses, and unclaimed directory listings.
          </p>
        </header>
        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {regions.map((region) => (
            <Link
              className="ledger-card rounded-lg p-4 transition hover:border-cyan-700"
              href={`/regions/${region.slug}`}
              key={region.id}
            >
              <h2 className="text-xl font-semibold">{region.name}</h2>
              <p className="mt-2 text-sm capitalize text-slate-600">
                {region.region_type.replaceAll("_", " ")}
              </p>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
