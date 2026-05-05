import { BreadcrumbSubtitle } from "@/components/navigation/breadcrumb-subtitle";

export default function RegionalInsightsPage() {
  return (
    <div className="space-y-6">
      <section className="page-hero">
        <BreadcrumbSubtitle
          items={[
            { href: "/tackle-box", label: "Tackle Box" },
            { href: "/tackle-box/sailor-talk", label: "Sailor Talk" },
            { label: "Regional insights" },
          ]}
        />
        <h1 className="mt-2 text-3xl font-semibold">Regional insights.</h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Planned regional summaries will use aggregated trip, catch,
          condition, and public data while protecting exact fishing spots.
        </p>
      </section>
    </div>
  );
}
