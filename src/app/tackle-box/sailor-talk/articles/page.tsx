import { BreadcrumbSubtitle } from "@/components/navigation/breadcrumb-subtitle";

export default function SailorTalkArticlesPage() {
  return (
    <div className="space-y-6">
      <section className="page-hero">
        <BreadcrumbSubtitle
          items={[
            { href: "/tackle-box", label: "Tackle Box" },
            { href: "/tackle-box/sailor-talk", label: "Sailor Talk" },
            { label: "Articles" },
          ]}
        />
        <h1 className="mt-2 text-3xl font-semibold">Articles.</h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Planned articles can become the editorial home for fishery patterns,
          captain observations, condition analysis, and booking opportunity
          stories.
        </p>
      </section>
    </div>
  );
}
