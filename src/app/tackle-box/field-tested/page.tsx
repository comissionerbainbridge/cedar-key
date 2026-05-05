import { BreadcrumbSubtitle } from "@/components/navigation/breadcrumb-subtitle";

export default function FieldTestedPage() {
  return (
    <div className="space-y-6">
      <section className="page-hero">
        <BreadcrumbSubtitle
          items={[
            { href: "/tackle-box", label: "Tackle Box" },
            { label: "Field Tested with Mike" },
          ]}
        />
        <h1 className="mt-2 text-3xl font-semibold">
          Future gear reviews in real charter conditions.
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Planned workflow: Mike fishes with CatchLedger captains, tests gear,
          features the captain and region, and turns the trip into episode,
          article, sponsor, and social content. Sponsor and affiliate disclosure
          fields are already represented in the database architecture.
        </p>
      </section>

      <section className="ledger-card rounded-lg p-4">
        <h2 className="text-xl font-semibold">MVP boundary</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          This is a planned media workflow, not an active MVP feature. Current
          priority stays trip logging, proof, content drafts, customers, and
          reminders.
        </p>
      </section>
    </div>
  );
}
