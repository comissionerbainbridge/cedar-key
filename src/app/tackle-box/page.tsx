import Link from "next/link";
import { BreadcrumbSubtitle } from "@/components/navigation/breadcrumb-subtitle";

const sections = [
  {
    href: "/tackle-box/field-tested",
    label: "Field Tested with Mike",
    text: "Future gear reviews, captain spotlights, sponsor disclosure, and gear redistribution.",
  },
  {
    href: "/tackle-box/sailor-talk",
    label: "Sailor Talk",
    text: "Future regional fishing insights from trip logs, catch records, conditions, and public datasets.",
  },
  {
    href: "/tackle-box/tide-watcher",
    label: "Tide Watcher Calendar",
    text: "Future tide, sun, moon, and operating-window planning powered by DockWarden.",
  },
];

export default function TackleBoxPage() {
  return (
    <div className="space-y-6">
      <section className="page-hero">
        <BreadcrumbSubtitle items={[{ label: "Tackle Box" }]} />
        <h1 className="mt-2 text-3xl font-semibold">
          Media, tools, giveaways, and fishing intelligence.
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Tackle Box is planned as the CatchLedger value-add hub. These pages
          are marked future so MVP trip logging, proof, content, and follow-up
          stay the priority.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {sections.map((section) => (
          <Link
            className="ledger-card rounded-lg p-4 transition hover:border-cyan-700"
            href={section.href}
            key={section.href}
          >
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Planned
            </span>
            <h2 className="mt-2 text-xl font-semibold text-slate-950">
              {section.label}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {section.text}
            </p>
          </Link>
        ))}
      </section>
    </div>
  );
}
