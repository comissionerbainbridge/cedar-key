import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CedarKeyCategoryTabs, CedarKeyDetailHeader, CedarKeyDetailSidebar } from "@/components/cedar-key";
import { getCedarKeyListingBySlug, cedarKeyTown, cedarKeyListings } from "@/lib/cedar-key";

export function generateStaticParams() {
  return cedarKeyListings.map((listing) => ({ slug: listing.slug }));
}

export async function generateMetadata({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>): Promise<Metadata> {
  const { slug } = await params;
  const listing = getCedarKeyListingBySlug(slug);

  if (!listing) {
    return { title: `${cedarKeyTown.name} listing not found` };
  }

  return {
    title: `${listing.title} | ${cedarKeyTown.name}`,
    description: listing.summary,
  };
}

export default async function CedarKeyBusinessPage({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const listing = getCedarKeyListingBySlug(slug);

  if (!listing) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <CedarKeyCategoryTabs active="business" />
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="space-y-6">
          <CedarKeyDetailHeader listing={listing} />
          <section className="ledger-card rounded-lg p-5 sm:p-6">
            <p className="ledger-label text-sm font-bold">Why travelers click</p>
            <p className="mt-3 text-base leading-7 text-[#4f4637]">
              {listing.businessPitch} Cedar Key visitors can browse the public directory without logging in, then jump into the detail page for a cleaner call to action.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-md bg-[#f8f3e8] p-4">
                <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">Neighborhood</p>
                <p className="mt-2 font-semibold text-[#18202a]">{listing.neighborhood}</p>
              </div>
              <div className="rounded-md bg-[#f8f3e8] p-4">
                <p className="text-xs font-black uppercase tracking-[0.08em] text-[#8a641f]">Placement</p>
                <p className="mt-2 font-semibold text-[#18202a]">{listing.premium ? "Premium feature slot" : "Free discovery slot"}</p>
              </div>
            </div>
          </section>
        </div>
        <CedarKeyDetailSidebar listing={listing} />
      </div>
    </div>
  );
}
