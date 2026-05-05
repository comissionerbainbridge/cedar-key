import Link from "next/link";

const contentAreas = [
  {
    href: "/trips",
    label: "Social posts",
    status: "Live through trip detail pages",
    text: "Generate Facebook and Instagram drafts from confirmed trip data, catches, media, notes, and conditions.",
  },
  {
    href: "/trips",
    label: "Trip recaps",
    status: "Live through trip detail pages",
    text: "Save reusable trip summaries in the ledger for later proof and customer follow-up.",
  },
  {
    href: "/trips",
    label: "Follow-up drafts",
    status: "Live through trip detail pages",
    text: "Create customer follow-up messages from real trip proof without sending anything automatically.",
  },
  {
    href: "/trips",
    label: "Fishing reports",
    status: "Planned",
    text: "Future drafts will combine Captain's Log notes, conditions, catch observations, and regional context.",
  },
];

export default function ContentPage() {
  return (
    <div className="space-y-6">
      <section className="page-hero">
        <p className="ledger-label text-sm font-semibold">
          Content
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Drafts from real trips.</h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          This page is the planned content command center. For MVP, generation
          still happens from each trip so every draft stays anchored to proof.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {contentAreas.map((area) => (
          <article
            className="ledger-card rounded-lg p-4"
            key={area.label}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-semibold">{area.label}</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {area.status}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">{area.text}</p>
            <Link
              className="mt-4 inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold btn-secondary-ledger"
              href={area.href}
            >
              Open trips
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}
