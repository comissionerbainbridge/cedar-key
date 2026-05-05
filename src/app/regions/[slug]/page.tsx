import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getBusinessesForRegion,
  getDirectoryListingsForRegion,
  getRegionBySlug,
} from "@/lib/services/discovery-service";
import { getSpeciesForRegion } from "@/lib/services/taxonomy-service";
import { createClient } from "@/lib/supabase/server";

export default async function RegionPage({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const supabase = await createClient();
  const region = await getRegionBySlug(supabase, slug);

  if (!region) {
    notFound();
  }

  const [businesses, listings, species] = await Promise.all([
    getBusinessesForRegion(supabase, region.id),
    getDirectoryListingsForRegion(supabase, region.id),
    getSpeciesForRegion(supabase, region.id),
  ]);

  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <section className="page-hero">
          <p className="ledger-label text-sm font-semibold">Region</p>
          <h1 className="mt-2 text-4xl font-semibold">{region.name}</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            Claimed CatchLedger businesses include booking tools, documented catch
            history, trip content, and active customer features. Unclaimed
            listings are basic public directory entries.
          </p>
        </section>

        <section className="ledger-card rounded-lg p-4">
          <h2 className="text-2xl font-semibold">Common species</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {species.length === 0 ? (
              <p className="text-sm text-slate-600">Species data is coming soon.</p>
            ) : (
              species.map((item) => (
                <Link
                  className="rounded-full bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-900"
                  href={`/species/${item.species.slug}`}
                  key={item.species_id}
                >
                  {item.species.common_name}
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="ledger-card rounded-lg p-4">
          <h2 className="text-2xl font-semibold">Claimed CatchLedger businesses</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {businesses.length === 0 ? (
              <p className="text-sm text-slate-600">
                No claimed CatchLedger businesses are assigned to this region yet.
              </p>
            ) : (
              businesses.map((business) => (
                <Link
                  className="rounded-md border border-slate-200 bg-white/55 p-4 transition hover:border-cyan-700"
                  href={`/business/${business.slug}`}
                  key={business.id}
                >
                  <h3 className="text-lg font-semibold">{business.name}</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Booking, proof, and trip content enabled.
                  </p>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="ledger-card rounded-lg p-4">
          <h2 className="text-2xl font-semibold">Unclaimed directory listings</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {listings.length === 0 ? (
              <p className="text-sm text-slate-600">
                No unclaimed listings have been added for this region.
              </p>
            ) : (
              listings.map((listing) => (
                <div
                  className="rounded-md border border-dashed border-slate-300 bg-white/45 p-4"
                  key={listing.id}
                >
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                    Unclaimed listing
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">
                    {listing.business_name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    {listing.city || region.name}
                    {listing.state ? `, ${listing.state}` : ""}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
