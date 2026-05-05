import { BreadcrumbSubtitle } from "@/components/navigation/breadcrumb-subtitle";

export default function FishingReportsPage() {
  return (
    <div className="space-y-6">
      <section className="page-hero">
        <BreadcrumbSubtitle
          items={[
            { href: "/tackle-box", label: "Tackle Box" },
            { href: "/tackle-box/sailor-talk", label: "Sailor Talk" },
            { label: "Fishing reports" },
          ]}
        />
        <h1 className="mt-2 text-3xl font-semibold">Fishing reports.</h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Planned fishing reports will combine Captain&apos;s Log notes,
          confirmed catches, trip conditions, and generalized regional context.
        </p>
      </section>
    </div>
  );
}
