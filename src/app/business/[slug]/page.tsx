import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicBusinessBySlug } from "@/lib/services/discovery-service";
import { getTripOfferings } from "@/lib/services/booking-service";
import { createClient } from "@/lib/supabase/server";

export default async function PublicBusinessPage({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const supabase = await createClient();
  const business = await getPublicBusinessBySlug(supabase, slug);

  if (!business) {
    notFound();
  }

  const offerings = await getTripOfferings(supabase, business.id);

  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <section className="page-hero">
          <p className="ledger-label text-sm font-semibold">
            CatchLedger Business
          </p>
          <h1 className="mt-2 text-4xl font-semibold">{business.name}</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            {business.description ||
              "A claimed CatchLedger business profile for booking requests, documented catch history, trip content, and customer follow-up."}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href={`/book/${business.slug}`}
            >
              Request a trip
            </Link>
            {business.website_url && (
              <Link
                className="btn-secondary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
                href={business.website_url}
              >
                Website
              </Link>
            )}
          </div>
        </section>

        <section className="ledger-card rounded-lg p-4">
          <h2 className="text-2xl font-semibold">Trip offerings</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {offerings.filter((offering) => offering.active).length === 0 ? (
              <p className="text-sm text-slate-600">
                This business has not added public trip offerings yet.
              </p>
            ) : (
              offerings
                .filter((offering) => offering.active)
                .map((offering) => (
                  <div
                    className="rounded-md border border-slate-200 bg-white/55 p-4"
                    key={offering.id}
                  >
                    <h3 className="text-lg font-semibold">{offering.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">
                      {offering.description || "Charter request available."}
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
