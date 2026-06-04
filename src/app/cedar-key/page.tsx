import Link from "next/link";
import { cedarKeyChamberCategories, cedarKeyChamberSource } from "@/lib/cedar-key/chamber";
import { cedarKeyOffer } from "@/lib/cedar-key/offer";
import {
  cedarKeyBeforeYouGoLinks,
  cedarKeyVisitorBasics,
  cedarKeyVisitorHelpLinks,
} from "@/lib/cedar-key/visitor-basics";
import { createClient } from "@/lib/supabase/server";
import { getRegionBySlug } from "@/lib/services/discovery-service";
import { getSpeciesForRegion, type Region } from "@/lib/services/taxonomy-service";

export const metadata = {
  title: "Cedar Key | Visitor trip guide",
  description:
    "A public Cedar Key destination guide with practical travel notes and real regional data.",
};

type CedarKeySpeciesCard = {
  id: string;
  common_name: string;
  description: string | null;
};

const cedarKeyFallbackRegion: Region = {
  id: "cedar-key",
  name: "Cedar Key",
  slug: "cedar-key",
  parent_region_id: "big-bend-nature-coast",
  region_type: "port" as const,
  description:
    "Cedar Key charter waters, islands, oyster bars, and nearby Big Bend flats.",
  state: "FL",
  country: "US",
  latitude: 29.1386,
  longitude: -83.0351,
  active: true,
  display_order: 310,
};

const cedarKeyFallbackSpecies: CedarKeySpeciesCard[] = [
  {
    id: "redfish",
    common_name: "Redfish",
    description:
      "Also known as red drum; a core inshore charter species across Florida.",
  },
];

const practicalNotes = [
  {
    title: "Before you arrive",
    body: "Use the guide to understand whether Cedar Key fits the kind of trip you want before you commit to the drive.",
  },
  {
    title: "On the ground",
    body: "Use the destination notes to orient yourself around access, parking, and the kind of waterfront experience Cedar Key is known for.",
  },
  {
    title: "When to return",
    body: "Come back when you want a quick refresher on the destination rather than a long generic travel article.",
  },
] as const;

export default async function CedarKeyPage() {
  const supabase = await createClient();
  let region = cedarKeyFallbackRegion;
  let commonSpecies = cedarKeyFallbackSpecies;

  try {
    const loadedRegion = await getRegionBySlug(supabase, "cedar-key");

    if (loadedRegion) {
      region = loadedRegion;

      try {
        const species = await getSpeciesForRegion(supabase, loadedRegion.id);
        const loadedSpecies = species.map((item) => item.species).filter(Boolean);
        if (loadedSpecies.length > 0) {
          commonSpecies = loadedSpecies.map((item) => ({
            id: item.id,
            common_name: item.common_name,
            description: item.description,
          }));
        }
      } catch {
        commonSpecies = cedarKeyFallbackSpecies;
      }
    }
  } catch {
    region = cedarKeyFallbackRegion;
    commonSpecies = cedarKeyFallbackSpecies;
  }

  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="page-hero rounded-2xl border border-cyan-900/10 bg-white/70 p-6 shadow-sm sm:p-8">
          <p className="ledger-label text-sm font-semibold">Cedar Key</p>
          <div className="mt-3 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <div>
              <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
                {cedarKeyOffer.headline}
              </h1>
              <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
                {cedarKeyOffer.subheadline}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
                  href="#destination-notes"
                >
                  {cedarKeyOffer.ctaLabel}
                </Link>
                <Link
                  className="btn-secondary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
                  href="/"
                >
                  {cedarKeyOffer.secondaryCtaLabel}
                </Link>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  ["Best for", "Travelers deciding whether Cedar Key is worth the trip"],
                  ["Promise", "Useful before the trip starts"],
                  ["Format", "Public guide pages, no login required"],
                ].map(([label, value]) => (
                  <div
                    className="rounded-lg border border-slate-200 bg-white p-4"
                    key={label}
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                      {label}
                    </p>
                    <p className="mt-2 text-base font-semibold text-slate-950">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <aside className="rounded-2xl border border-cyan-900/10 bg-[#071827] p-5 text-[#f8f3e8] shadow-[0_20px_40px_rgba(7,24,39,0.18)]">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#f0b429]">
                Public guide
              </p>
              <p className="mt-3 text-3xl font-black tracking-tight">
                {cedarKeyOffer.title}
              </p>
              <p className="mt-4 text-base leading-7 text-[#efe2c6]">
                This page is for people deciding whether to visit Cedar Key. It
                answers practical questions before the visitor arrives.
              </p>
              <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-[#f0b429]">What visitors get</p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-[#efe2c6]">
                  {cedarKeyOffer.highlights.slice(0, 3).map((item) => (
                    <li className="flex gap-2" key={item}>
                      <span aria-hidden="true">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </section>

        <section id="destination-notes" className="mt-6 grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Seeded from the chamber</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Public Cedar Key facts lifted from the official chamber site.
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              This is the first pass at real visitor data: official source pages, chamber contact info,
              and sample listings from the Eat, Play, and Stay sections.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Official source</p>
                <p className="mt-2 text-base font-semibold text-slate-950">{cedarKeyChamberSource.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{cedarKeyChamberSource.summary}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Contact</p>
                <p className="mt-2 text-base font-semibold text-slate-950">{cedarKeyChamberSource.contact.phone}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">{cedarKeyChamberSource.contact.address}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">{cedarKeyChamberSource.contact.hours}</p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {cedarKeyChamberCategories.map((category) => (
                <div className="rounded-xl border border-slate-200 bg-white p-4" key={category.label}>
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-cyan-800">{category.label}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{category.intro}</p>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
                    {category.sampleListings.slice(0, 3).map((item) => (
                      <li className="rounded-lg bg-slate-50 px-3 py-2" key={item.name}>
                        <p className="font-semibold text-slate-950">{item.name}</p>
                        <p className="text-xs leading-5 text-slate-600">{item.details}</p>
                      </li>
                    ))}
                  </ul>
                  <a
                    className="mt-3 inline-flex text-sm font-semibold text-cyan-800 underline decoration-cyan-200 underline-offset-4"
                    href={category.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    View the official page
                  </a>
                </div>
              ))}
            </div>
          </article>

          <article className="ledger-card rounded-2xl p-6">
            <p className="ledger-label text-sm font-semibold">Destination snapshot</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Cedar Key as a real place, not a mock listing.
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  Region type
                </p>
                <p className="mt-2 text-base font-semibold text-slate-950">
                  {region.region_type}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  Location
                </p>
                <p className="mt-2 text-base font-semibold text-slate-950">
                  {region.state || "FL"}
                  {typeof region.latitude === "number" && typeof region.longitude === "number"
                    ? ` · ${region.latitude.toFixed(4)}, ${region.longitude.toFixed(4)}`
                    : ""}
                </p>
              </div>
              <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  What the seeded region says
                </p>
                <p className="mt-2 text-base leading-7 text-slate-700">
                  {region.description ||
                    "A practical destination guide for Cedar Key that should help visitors understand the area before they travel."}
                </p>
              </div>
            </div>
          </article>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Before you go</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              The trip gets better when the first questions are already answered.
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {cedarKeyBeforeYouGoLinks.map((item) => (
                <Link
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-cyan-300 hover:bg-cyan-50/40"
                  href={item.href}
                  key={item.href}
                >
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-cyan-800">{item.label}</p>
                </Link>
              ))}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                ["Parking", cedarKeyVisitorBasics.parking.intro],
                ["Getting around", cedarKeyVisitorBasics.gettingAround.intro],
                ["Best time", cedarKeyVisitorBasics.bestTimeToVisit.intro],
              ].map(([label, body]) => (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={label}>
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-cyan-800">{label}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Guide map</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              The Cedar Key guide should answer the first five visitor questions.
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ["Getting there", "/cedar-key/getting-there", "Arrival, contact info, and the official starting point."],
                ["Where to eat", "/cedar-key/where-to-eat", "Chamber-sourced food and drink listings."],
                ["What to do", "/cedar-key/what-to-do", "Charters, tours, and rentals."],
                ["Where to stay", "/cedar-key/where-to-stay", "Hotels, cottages, RVs, and condos."],
                ["Best time to visit", "/cedar-key/when-to-visit", "Calendar and timing notes."],
              ].map(([label, href, body]) => (
                <Link
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-cyan-300 hover:bg-cyan-50/40"
                  href={href as string}
                  key={href as string}
                >
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-cyan-800">{label}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
                </Link>
              ))}
            </div>
          </article>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.98fr_1.02fr]">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Visitor help</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Weather, access, and quick answers for trip planning.
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {cedarKeyVisitorHelpLinks.map((item) => (
                <Link
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-cyan-300 hover:bg-cyan-50/40"
                  href={item.href}
                  key={item.href}
                >
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-cyan-800">{item.label}</p>
                </Link>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Source discipline</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Use official pages first, then add editorial context.</h2>
            <ul className="mt-5 space-y-4 text-base leading-7 text-slate-600">
              {[
                "Chamber pages are the authoritative seed source for listings and categories.",
                "Editorial text should help the visitor choose, not replace the source pages.",
                "If the chamber changes, the guide should update from the source rather than inventing data.",
              ].map((item) => (
                <li className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={item}>
                  <p>{item}</p>
                </li>
              ))}
            </ul>
          </article>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="ledger-label text-sm font-semibold">Why it matters</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">
            Visitors come back when the page answers real questions.
          </h2>
          <ul className="mt-5 space-y-4 text-base leading-7 text-slate-600">
            {practicalNotes.map((item) => (
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={item.title}>
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-cyan-800">
                  {item.title}
                </p>
                <p className="mt-2">{item.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          <article className="rounded-2xl border border-[#c8922e]/45 bg-[#efe2c6] p-6 text-[#18202a]">
            <p className="ledger-label text-sm font-semibold">Best fit</p>
            <h2 className="mt-2 text-2xl font-semibold">Who this is for</h2>
            <ul className="mt-4 space-y-2 text-base leading-7">
              {[
                "people comparing Cedar Key against other trips",
                "travelers looking for practical local notes before they arrive",
                "visitors who prefer useful destination info over fluff",
              ].map((item) => (
                <li className="flex gap-2" key={item}>
                  <span aria-hidden="true">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="ledger-label text-sm font-semibold">Common regional species</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Real regional data, not placeholder inventory.
            </h2>
            <div className="mt-4 space-y-3">
              {commonSpecies.length === 0 ? (
                <p className="text-base leading-7 text-slate-600">
                  Species data is coming soon.
                </p>
              ) : (
                commonSpecies.map((item) => (
                  <div
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    key={item.id}
                  >
                    <p className="text-base font-semibold text-slate-950">
                      {item.common_name}
                    </p>
                    {item.description ? (
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </article>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="ledger-label text-sm font-semibold">Next step</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">
            Build the destination guide around facts first, then add more pages only when the data is real.
          </h2>
          <ol className="mt-4 space-y-3 text-base leading-7 text-slate-600">
            {cedarKeyOffer.nextSteps.map((item, index) => (
              <li className="flex gap-3" key={item}>
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-700 text-xs font-bold text-white">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              className="btn-primary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href="#destination-notes"
            >
              {cedarKeyOffer.ctaLabel}
            </Link>
            <Link
              className="btn-secondary-ledger inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
              href="/"
            >
              Back to home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
