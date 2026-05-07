import Link from "next/link";
import { getActiveSpecies } from "@/lib/services/taxonomy-service";
import { createClient } from "@/lib/supabase/server";

export default async function SpeciesPage() {
  const supabase = await createClient();
  const species = await getActiveSpecies(supabase);

  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="page-hero">
          <p className="ledger-label text-sm font-semibold">Species</p>
          <h1 className="mt-2 text-4xl font-semibold">
            Species now power regional discovery.
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            Search for fish inside Regions to highlight where they are commonly
            targeted and which captains offer matching trips.
          </p>
          <Link
            className="btn-primary-ledger mt-4 inline-flex rounded-md px-4 py-2 text-sm font-semibold"
            href="/regions"
          >
            Open Regions discovery
          </Link>
        </section>
        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {species.map((item) => (
            <Link
              className="ledger-card rounded-lg p-4 transition hover:border-cyan-700"
              href={`/species/${item.slug}`}
              key={item.id}
            >
              <h2 className="text-xl font-semibold">{item.common_name}</h2>
              <p className="mt-2 text-sm capitalize text-slate-600">
                {item.category || "charter species"}
              </p>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
