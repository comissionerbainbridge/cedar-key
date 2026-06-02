import Link from "next/link";

export function CedarKeyPremiumCta() {
  return (
    <section className="ledger-card rounded-lg p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <p className="ledger-label text-sm font-bold">For Cedar Key businesses</p>
          <h2 className="mt-2 text-3xl font-bold text-[#18202a]">Claim a premium spot and make your local listing feel like a destination page.</h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[#4f4637]">
            Premium placements get the strongest visual treatment, a clearer booking or visit CTA, and a route into the detailed business page.
          </p>
        </div>
        <div className="flex flex-col gap-3 lg:items-end">
          <Link
            className="btn-primary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-base font-black transition"
            href="/cedar-key/for-businesses"
          >
            See business options
          </Link>
          <Link
            className="btn-secondary-ledger inline-flex min-h-12 items-center justify-center rounded-md px-5 text-base font-bold transition"
            href="/cedar-key/business/cedar-harbor-house"
          >
            Preview a premium detail page
          </Link>
        </div>
      </div>
    </section>
  );
}
