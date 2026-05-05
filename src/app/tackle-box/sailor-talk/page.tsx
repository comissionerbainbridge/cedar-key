import { BreadcrumbSubtitle } from "@/components/navigation/breadcrumb-subtitle";

export default function SailorTalkPage() {
  return (
    <div className="space-y-6">
      <section className="page-hero">
        <BreadcrumbSubtitle
          items={[
            { href: "/tackle-box", label: "Tackle Box" },
            { label: "Sailor Talk" },
          ]}
        />
        <h1 className="mt-2 text-3xl font-semibold">
          Future regional fishing intelligence.
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Sailor Talk is planned for trend analysis and editorial content built
          from trip logs, catch observations, conditions, prompted answers,
          photo metadata, and public sources like NOAA or FWC data.
        </p>
      </section>

      <section className="ledger-card rounded-lg p-4">
        <h2 className="text-xl font-semibold">Privacy rule</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Exact fishing locations stay private by default. Public insight
          summaries should use generalized regions unless a captain explicitly
          chooses otherwise.
        </p>
      </section>
    </div>
  );
}
