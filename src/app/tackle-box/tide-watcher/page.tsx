import { BreadcrumbSubtitle } from "@/components/navigation/breadcrumb-subtitle";

export default function TideWatcherPage() {
  return (
    <div className="space-y-6">
      <section className="page-hero">
        <BreadcrumbSubtitle
          items={[
            { href: "/tackle-box", label: "Tackle Box" },
            { label: "Tide Watcher Calendar" },
          ]}
        />
        <h1 className="mt-2 text-3xl font-semibold">
          Future tide-based planning powered by DockWarden.
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Tide Watcher Calendar is the CatchLedger-facing planning tool for
          tides, operating windows, sun/moon context, vessel constraints, and
          special trip promotions. DockWarden remains the underlying product and
          IP name.
        </p>
      </section>

      <section className="ledger-card rounded-lg p-4">
        <h2 className="text-xl font-semibold">Planned use</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Future versions can turn strong tide windows into suggested promos or
          compare planned conditions with documented trip outcomes. It is not
          part of the core trip logging path yet.
        </p>
      </section>
    </div>
  );
}
