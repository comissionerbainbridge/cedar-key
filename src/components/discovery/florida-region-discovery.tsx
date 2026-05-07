"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type {
  DiscoveryOffering,
  DiscoveryRegionSpecies,
  PublicBusiness,
  RegionDiscoveryData,
} from "@/lib/services/discovery-service";
import type { Region, Species } from "@/lib/services/taxonomy-service";

type MapRegion = {
  slug: string;
  shortName: string;
  prizedCatch: string;
  path: string;
  label: { x: number; y: number };
  viewBox: string;
};

const mapRegions: MapRegion[] = [
  {
    slug: "panhandle",
    shortName: "Panhandle",
    prizedCatch: "Bull redfish",
    path: "M27 104 L170 101 L180 118 L169 143 L92 150 L53 141 L24 126 Z",
    label: { x: 92, y: 126 },
    viewBox: "12 80 190 92",
  },
  {
    slug: "big-bend-nature-coast",
    shortName: "Big Bend",
    prizedCatch: "Scallop run",
    path: "M174 111 L219 139 L232 184 L219 224 L190 244 L158 181 Z",
    label: { x: 198, y: 178 },
    viewBox: "140 96 115 165",
  },
  {
    slug: "tampa-bay-west-central",
    shortName: "Tampa Bay",
    prizedCatch: "Tarpon",
    path: "M193 246 L229 226 L255 255 L267 314 L244 346 L210 323 L190 282 Z",
    label: { x: 230, y: 288 },
    viewBox: "176 216 108 148",
  },
  {
    slug: "sarasota-charlotte-harbor",
    shortName: "Sarasota",
    prizedCatch: "Snook",
    path: "M244 348 L269 320 L292 366 L286 421 L257 423 L232 383 Z",
    label: { x: 263, y: 378 },
    viewBox: "218 314 92 126",
  },
  {
    slug: "southwest-everglades",
    shortName: "Southwest",
    prizedCatch: "Permit",
    path: "M258 426 L290 426 L310 474 L291 513 L252 500 L230 457 Z",
    label: { x: 273, y: 466 },
    viewBox: "218 408 112 126",
  },
  {
    slug: "florida-keys",
    shortName: "Keys",
    prizedCatch: "Bonefish",
    path: "M258 504 L293 519 L333 527 L349 522 L338 509 L297 500 L264 488 Z",
    label: { x: 311, y: 512 },
    viewBox: "246 478 112 62",
  },
  {
    slug: "northeast-first-coast",
    shortName: "First Coast",
    prizedCatch: "King mackerel",
    path: "M218 106 L276 123 L295 193 L276 243 L239 210 L225 150 Z",
    label: { x: 258, y: 171 },
    viewBox: "204 92 106 170",
  },
  {
    slug: "space-coast-central-east",
    shortName: "Space Coast",
    prizedCatch: "Cobia",
    path: "M276 246 L301 203 L323 297 L312 369 L292 366 L268 314 Z",
    label: { x: 299, y: 304 },
    viewBox: "258 194 82 190",
  },
  {
    slug: "southeast-gold-coast",
    shortName: "Gold Coast",
    prizedCatch: "Sailfish",
    path: "M292 369 L314 371 L324 464 L307 490 L289 456 Z",
    label: { x: 307, y: 420 },
    viewBox: "278 354 62 152",
  },
];

const popularSpecies = [
  "redfish",
  "speckled-trout",
  "snook",
  "tarpon",
  "grouper",
  "snapper",
  "cobia",
  "flounder",
  "sheepshead",
  "scallop",
];

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function parseCharterTypes(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parseCharterTypes(parsed);
    } catch {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
}

function formatMoney(value: number | null) {
  if (value === null) {
    return "Price varies";
  }

  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(value);
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  }

  return remainder === 0 ? `${hours} hr` : `${hours} hr ${remainder} min`;
}

function getDescendantIds(regionId: string, childrenByParent: Map<string, Region[]>) {
  const ids = new Set([regionId]);
  const stack = [...(childrenByParent.get(regionId) ?? [])];

  while (stack.length > 0) {
    const current = stack.pop();

    if (!current || ids.has(current.id)) {
      continue;
    }

    ids.add(current.id);
    stack.push(...(childrenByParent.get(current.id) ?? []));
  }

  return ids;
}

function locationLabel(region: Region | undefined) {
  if (!region) {
    return "Florida";
  }

  return region.region_type === "port"
    ? `${region.name} launch area`
    : region.name;
}

function projectFloridaPoint(region: Region) {
  const longitude = region.longitude ?? -82.6;
  const latitude = region.latitude ?? 28.2;
  const x = 28 + ((longitude + 87.55) / 7.55) * 300;
  const y = 520 - ((latitude - 24.45) / 6.35) * 420;

  return { x, y };
}

export function FloridaRegionDiscovery({
  initialSpeciesSlug,
  data,
}: Readonly<{ data: RegionDiscoveryData; initialSpeciesSlug?: string }>) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [selectedRegionSlug, setSelectedRegionSlug] = useState<string | null>(null);
  const [selectedLocationSlug, setSelectedLocationSlug] = useState<string | null>(null);
  const [speciesQuery, setSpeciesQuery] = useState("");
  const [selectedSpeciesSlugs, setSelectedSpeciesSlugs] = useState<string[]>(
    initialSpeciesSlug ? [initialSpeciesSlug] : [],
  );
  const [disabledSpeciesSlugs, setDisabledSpeciesSlugs] = useState<string[]>([]);
  const [selectedCharterTypes, setSelectedCharterTypes] = useState<string[]>([]);
  const [charterQuery, setCharterQuery] = useState("");

  const derived = useMemo(() => {
    const regionBySlug = new Map(data.regions.map((region) => [region.slug, region]));
    const regionById = new Map(data.regions.map((region) => [region.id, region]));
    const speciesById = new Map(data.species.map((species) => [species.id, species]));
    const speciesBySlug = new Map(data.species.map((species) => [species.slug, species]));
    const childrenByParent = new Map<string, Region[]>();

    for (const region of data.regions) {
      if (!region.parent_region_id) {
        continue;
      }

      const children = childrenByParent.get(region.parent_region_id) ?? [];
      children.push(region);
      childrenByParent.set(region.parent_region_id, children);
    }

    const regionSpeciesByRegion = new Map<string, DiscoveryRegionSpecies[]>();

    for (const item of data.regionSpecies) {
      const items = regionSpeciesByRegion.get(item.region_id) ?? [];
      items.push(item);
      regionSpeciesByRegion.set(item.region_id, items);
    }

    const businessRegionIds = new Map<string, Set<string>>();

    for (const business of data.businesses) {
      businessRegionIds.set(
        business.id,
        new Set(business.primary_region_id ? [business.primary_region_id] : []),
      );
    }

    for (const item of data.businessRegions) {
      const ids = businessRegionIds.get(item.business_id) ?? new Set<string>();
      ids.add(item.region_id);
      businessRegionIds.set(item.business_id, ids);
    }

    const offeringsByBusiness = new Map<string, DiscoveryOffering[]>();

    for (const offering of data.offerings) {
      const offerings = offeringsByBusiness.get(offering.business_id) ?? [];
      offerings.push(offering);
      offeringsByBusiness.set(offering.business_id, offerings);

      if (offering.default_region_id) {
        const ids = businessRegionIds.get(offering.business_id) ?? new Set<string>();
        ids.add(offering.default_region_id);
        businessRegionIds.set(offering.business_id, ids);
      }
    }

    const charterTypes = new Set<string>();

    for (const offering of data.offerings) {
      charterTypes.add(offering.charter_type || offering.title);
    }

    for (const listing of data.directoryListings) {
      for (const type of parseCharterTypes(listing.charter_types)) {
        charterTypes.add(type);
      }
    }

    return {
      businessRegionIds,
      charterTypes: [...charterTypes].filter(Boolean).sort(),
      childrenByParent,
      offeringsByBusiness,
      regionById,
      regionBySlug,
      regionSpeciesByRegion,
      speciesById,
      speciesBySlug,
    };
  }, [data]);

  const selectedRegion = selectedRegionSlug
    ? derived.regionBySlug.get(selectedRegionSlug)
    : undefined;
  const selectedLocation = selectedLocationSlug
    ? derived.regionBySlug.get(selectedLocationSlug)
    : undefined;
  const activeViewRegion = selectedLocation ?? selectedRegion;
  const selectedRegionConfig = selectedRegionSlug
    ? mapRegions.find((region) => region.slug === selectedRegionSlug)
    : undefined;
  const activeSpeciesSlugs = selectedSpeciesSlugs.filter(
    (slug) => !disabledSpeciesSlugs.includes(slug),
  );
  const activeSpeciesIds = activeSpeciesSlugs
    .map((slug) => derived.speciesBySlug.get(slug)?.id)
    .filter((id): id is string => Boolean(id));

  const selectedRegionIds = useMemo(() => {
    if (!activeViewRegion && selectedRegionSlug) {
      return new Set<string>();
    }

    if (!activeViewRegion) {
      return new Set(data.regions.map((region) => region.id));
    }

    return getDescendantIds(activeViewRegion.id, derived.childrenByParent);
  }, [activeViewRegion, data.regions, derived.childrenByParent, selectedRegionSlug]);

  const regionMatchesFish = (region: Region | undefined) => {
    if (!region || activeSpeciesIds.length === 0) {
      return true;
    }

    const descendantIds = getDescendantIds(region.id, derived.childrenByParent);
    const speciesIds = new Set<string>();

    for (const id of descendantIds) {
      for (const item of derived.regionSpeciesByRegion.get(id) ?? []) {
        speciesIds.add(item.species_id);
      }
    }

    return activeSpeciesIds.every((id) => speciesIds.has(id));
  };

  const topSpeciesForRegion = (region: Region | undefined) => {
    if (!region) {
      return [];
    }

    const descendantIds = getDescendantIds(region.id, derived.childrenByParent);
    const speciesIds: string[] = [];

    for (const id of descendantIds) {
      for (const item of derived.regionSpeciesByRegion.get(id) ?? []) {
        if (!speciesIds.includes(item.species_id)) {
          speciesIds.push(item.species_id);
        }
      }
    }

    return speciesIds
      .map((id) => derived.speciesById.get(id))
      .filter((species): species is Species => Boolean(species))
      .slice(0, 3);
  };

  const businessMatchesRegion = (business: PublicBusiness) => {
    const ids = derived.businessRegionIds.get(business.id);

    if (!ids || ids.size === 0) {
      return !activeViewRegion && !selectedRegionSlug;
    }

    return [...ids].some((id) => selectedRegionIds.has(id));
  };

  const businessMatchesCharter = (business: PublicBusiness) => {
    const offerings = derived.offeringsByBusiness.get(business.id) ?? [];
    const selected = selectedCharterTypes.map(normalize);
    const query = normalize(charterQuery);

    if (selected.length === 0 && query.length === 0) {
      return true;
    }

    return offerings.some((offering) => {
      const fields = [offering.title, offering.charter_type ?? "", offering.description ?? ""]
        .join(" ")
        .toLowerCase();

      return (
        (selected.length === 0 ||
          selected.some((type) => fields.includes(type))) &&
        (query.length === 0 || fields.includes(query))
      );
    });
  };

  const filteredBusinesses = data.businesses.filter(
    (business) =>
      businessMatchesRegion(business) &&
      businessMatchesCharter(business) &&
      (!activeViewRegion || regionMatchesFish(activeViewRegion)),
  );

  const filteredListings = data.directoryListings.filter((listing) => {
    const listingRegionMatch = !activeViewRegion
      ? true
      : listing.region_id
        ? selectedRegionIds.has(listing.region_id)
        : false;
    const charterTypes = parseCharterTypes(listing.charter_types);
    const selected = selectedCharterTypes.map(normalize);
    const query = normalize(charterQuery);
    const charterText = charterTypes.join(" ").toLowerCase();

    return (
      listingRegionMatch &&
      (selected.length === 0 || selected.some((type) => charterText.includes(type))) &&
      (query.length === 0 || charterText.includes(query))
    );
  });

  const suggestedSpecies = data.species
    .filter((species) => !selectedSpeciesSlugs.includes(species.slug))
    .filter((species) => {
      if (!speciesQuery.trim()) {
        return popularSpecies.includes(species.slug);
      }

      return species.common_name.toLowerCase().includes(speciesQuery.toLowerCase());
    })
    .sort((a, b) => {
      const aIndex = popularSpecies.indexOf(a.slug);
      const bIndex = popularSpecies.indexOf(b.slug);

      if (aIndex === -1 && bIndex === -1) {
        return a.common_name.localeCompare(b.common_name);
      }

      return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex);
    })
    .slice(0, 10);

  const activeMapConfig = selectedRegionConfig;
  const hoveredRegion = hoveredSlug ? derived.regionBySlug.get(hoveredSlug) : undefined;
  const hoveredConfig = hoveredSlug
    ? mapRegions.find((region) => region.slug === hoveredSlug)
    : undefined;
  const viewBox = selectedLocation
    ? activeMapConfig?.viewBox ?? "0 70 360 480"
    : selectedRegion
      ? activeMapConfig?.viewBox ?? "0 70 360 480"
      : "0 70 360 480";
  const childLocations = selectedRegion
    ? derived.childrenByParent.get(selectedRegion.id) ?? []
    : [];

  function toggleSpecies(slug: string) {
    setSelectedSpeciesSlugs((current) =>
      current.includes(slug) ? current : [...current, slug],
    );
    setDisabledSpeciesSlugs((current) => current.filter((item) => item !== slug));
    setSpeciesQuery("");
  }

  function toggleSpeciesEnabled(slug: string) {
    setDisabledSpeciesSlugs((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug],
    );
  }

  function toggleCharterType(type: string) {
    setSelectedCharterTypes((current) =>
      current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type],
    );
  }

  function selectRegion(slug: string) {
    setSelectedRegionSlug(slug);
    setSelectedLocationSlug(null);
  }

  return (
    <div className="space-y-5">
      <section className="page-hero">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="ledger-label text-sm font-semibold">Regions</p>
            <h1 className="mt-2 text-4xl font-semibold">
              Find the right Florida charter.
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              Search by water, fish, and charter type. Regions become the map,
              species become filters, and captains surface as your trip gets more
              specific.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-md border border-slate-200 bg-white/45 p-3 text-center">
            <div>
              <p className="text-2xl font-semibold">{data.businesses.length}</p>
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
                Captains
              </p>
            </div>
            <div>
              <p className="text-2xl font-semibold">{data.species.length}</p>
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
                Fish
              </p>
            </div>
            <div>
              <p className="text-2xl font-semibold">{data.offerings.length}</p>
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
                Charters
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="ledger-card overflow-hidden rounded-lg">
        <div className="grid gap-0 lg:grid-cols-[minmax(0,1.3fr)_20rem]">
          <div className="border-b border-slate-200 p-4 lg:border-b-0 lg:border-r">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              <button
                className="rounded-md border border-slate-200 bg-white/60 px-3 py-2 text-slate-700 transition hover:border-cyan-700"
                onClick={() => {
                  setSelectedRegionSlug(null);
                  setSelectedLocationSlug(null);
                }}
                type="button"
              >
                Florida
              </button>
              {selectedRegion && (
                <>
                  <span className="text-slate-500">/</span>
                  <button
                    className="rounded-md border border-slate-200 bg-white/60 px-3 py-2 text-slate-700 transition hover:border-cyan-700"
                    onClick={() => setSelectedLocationSlug(null)}
                    type="button"
                  >
                    {selectedRegion.name}
                  </button>
                </>
              )}
              {!selectedRegion && selectedRegionConfig && (
                <>
                  <span className="text-slate-500">/</span>
                  <span className="rounded-md bg-cyan-50 px-3 py-2 text-cyan-900">
                    {selectedRegionConfig.shortName}
                  </span>
                </>
              )}
              {selectedLocation && (
                <>
                  <span className="text-slate-500">/</span>
                  <span className="rounded-md bg-cyan-50 px-3 py-2 text-cyan-900">
                    {selectedLocation.name}
                  </span>
                </>
              )}
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-[#dbe8dc] p-2">
              <svg
                aria-label="Florida regions map"
                className="h-[28rem] w-full"
                role="img"
                viewBox={viewBox}
              >
                <rect fill="#dbe8dc" height="620" width="420" x="-20" y="20" />
                <path
                  d="M28 102 L176 99 L226 126 L279 122 L302 188 L326 303 L327 416 L350 524 L292 529 L235 496 L207 426 L188 302 L158 184 L70 153 L24 128 Z"
                  fill="#eef4e8"
                  stroke="#6f6048"
                  strokeWidth="2"
                />
                {mapRegions.map((regionConfig) => {
                  const region = derived.regionBySlug.get(regionConfig.slug);
                  const isSelected = selectedRegionSlug === regionConfig.slug;
                  const isHovered = hoveredSlug === regionConfig.slug;
                  const fishMatch = regionMatchesFish(region);
                  const captainCount = data.businesses.filter((business) => {
                    const ids = derived.businessRegionIds.get(business.id);
                    const regionIds = region
                      ? getDescendantIds(region.id, derived.childrenByParent)
                      : new Set<string>();

                    return ids ? [...ids].some((id) => regionIds.has(id)) : false;
                  }).length;

                  return (
                    <g key={regionConfig.slug}>
                      <path
                        aria-label={region?.name ?? regionConfig.shortName}
                        d={regionConfig.path}
                        fill={
                          isSelected
                            ? "#f0b429"
                            : fishMatch && activeSpeciesSlugs.length > 0
                              ? "#8fb89f"
                              : "#c7b18a"
                        }
                        opacity={!fishMatch && activeSpeciesSlugs.length > 0 ? 0.34 : 0.92}
                        role="button"
                        stroke={isHovered || isSelected ? "#071827" : "#6f6048"}
                        strokeWidth={isHovered || isSelected ? 3 : 1.4}
                        tabIndex={0}
                        onClick={() => selectRegion(regionConfig.slug)}
                        onFocus={() => setHoveredSlug(regionConfig.slug)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            selectRegion(regionConfig.slug);
                          }
                        }}
                        onMouseEnter={() => setHoveredSlug(regionConfig.slug)}
                        onMouseLeave={() => setHoveredSlug(null)}
                      />
                      <text
                        fill="#071827"
                        fontSize="9"
                        fontWeight="700"
                        pointerEvents="none"
                        textAnchor="middle"
                        x={regionConfig.label.x}
                        y={regionConfig.label.y}
                      >
                        {regionConfig.shortName}
                      </text>
                      {captainCount > 0 && (
                        <circle
                          cx={regionConfig.label.x + 31}
                          cy={regionConfig.label.y - 14}
                          fill="#071827"
                          r="8"
                        />
                      )}
                      {captainCount > 0 && (
                        <text
                          fill="#f8f3e8"
                          fontSize="8"
                          fontWeight="800"
                          pointerEvents="none"
                          textAnchor="middle"
                          x={regionConfig.label.x + 31}
                          y={regionConfig.label.y - 11}
                        >
                          {captainCount}
                        </text>
                      )}
                    </g>
                  );
                })}
                {childLocations.map((location) => (
                  <g key={location.id}>
                    <circle
                      cx={projectFloridaPoint(location).x}
                      cy={projectFloridaPoint(location).y}
                      fill={
                        selectedLocationSlug === location.slug ? "#071827" : "#f8f3e8"
                      }
                      r="7"
                      stroke="#f0b429"
                      strokeWidth="2"
                      onClick={() => setSelectedLocationSlug(location.slug)}
                    />
                    <text
                      fill="#071827"
                      fontSize="8"
                      fontWeight="700"
                      pointerEvents="none"
                      textAnchor="middle"
                      x={projectFloridaPoint(location).x}
                      y={projectFloridaPoint(location).y + 16}
                    >
                      {location.name}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <aside className="p-4">
            <p className="ledger-label text-sm font-semibold">
              {hoveredRegion ? "Region preview" : "Current view"}
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              {hoveredRegion
                ? hoveredRegion.name
                : activeViewRegion
                  ? locationLabel(activeViewRegion)
                  : selectedRegionConfig?.shortName ?? "Florida"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {(hoveredRegion ?? activeViewRegion)?.description ||
                "Choose a Florida fishing region to zoom into local ports, launch areas, and bookable charter options."}
            </p>
            <div className="mt-4 grid gap-2 text-sm">
              <div className="rounded-md border border-slate-200 bg-white/50 p-3">
                <p className="font-bold">{filteredBusinesses.length}</p>
                <p className="text-slate-600">captains and businesses in view</p>
              </div>
              <div className="rounded-md border border-slate-200 bg-white/50 p-3">
                <p className="font-bold">
                  {topSpeciesForRegion(hoveredRegion ?? activeViewRegion)
                .map((species) => species.common_name)
                    .join(", ") ||
                  (selectedRegionConfig
                    ? "Apply the region seed to connect species"
                    : "Species data coming soon")}
                </p>
                <p className="text-slate-600">frequent regional targets</p>
              </div>
              <div className="rounded-md border border-slate-200 bg-white/50 p-3">
                <p className="font-bold">
                  {hoveredConfig?.prizedCatch ??
                    activeMapConfig?.prizedCatch ??
                    "Trophy catch"}
                </p>
                <p className="text-slate-600">rare prized catch suggestion</p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">Trip filters</p>
          <h2 className="mt-2 text-2xl font-semibold">Build the trip</h2>

          <label className="mt-4 block text-sm font-semibold" htmlFor="species-search">
            Fish search
          </label>
          <input
            className="mt-2 h-11 w-full rounded-md border border-slate-200 px-3"
            id="species-search"
            onChange={(event) => setSpeciesQuery(event.target.value)}
            placeholder="Search species"
            type="search"
            value={speciesQuery}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestedSpecies.map((species) => (
              <button
                className="rounded-full border border-slate-200 bg-white/60 px-3 py-1.5 text-sm font-semibold transition hover:border-cyan-700"
                key={species.id}
                onClick={() => toggleSpecies(species.slug)}
                type="button"
              >
                {species.common_name}
              </button>
            ))}
          </div>

          {selectedSpeciesSlugs.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
                Selected fish
              </p>
              {selectedSpeciesSlugs.map((slug) => {
                const species = derived.speciesBySlug.get(slug);
                const disabled = disabledSpeciesSlugs.includes(slug);

                if (!species) {
                  return null;
                }

                return (
                  <label
                    className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white/50 px-3 py-2 text-sm font-semibold"
                    key={slug}
                  >
                    <span>{species.common_name}</span>
                    <input
                      checked={!disabled}
                      onChange={() => toggleSpeciesEnabled(slug)}
                      type="checkbox"
                    />
                  </label>
                );
              })}
            </div>
          )}

          <label className="mt-5 block text-sm font-semibold" htmlFor="charter-search">
            Charter search
          </label>
          <input
            className="mt-2 h-11 w-full rounded-md border border-slate-200 px-3"
            id="charter-search"
            onChange={(event) => setCharterQuery(event.target.value)}
            placeholder="Inshore, scallop, family..."
            type="search"
            value={charterQuery}
          />
          <div className="mt-3 space-y-2">
            {derived.charterTypes.slice(0, 10).map((type) => (
              <label
                className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white/50 px-3 py-2 text-sm font-semibold"
                key={type}
              >
                <span>{type}</span>
                <input
                  checked={selectedCharterTypes.includes(type)}
                  onChange={() => toggleCharterType(type)}
                  type="checkbox"
                />
              </label>
            ))}
          </div>
        </aside>

        <div className="space-y-4">
          <div className="ledger-card rounded-lg p-4">
            <p className="ledger-label text-sm font-semibold">Captains</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="text-2xl font-semibold">
                {filteredBusinesses.length} matches near{" "}
                {activeViewRegion
                  ? locationLabel(activeViewRegion)
                  : selectedRegionConfig?.shortName ?? "Florida"}
              </h2>
              <p className="text-sm text-slate-600">
                Filters update this list as you narrow fish and charter type.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredBusinesses.map((business) => {
              const offerings = derived.offeringsByBusiness.get(business.id) ?? [];
              const firstOffering = offerings[0];
              const businessRegions = [...(derived.businessRegionIds.get(business.id) ?? [])]
                .map((id) => derived.regionById.get(id)?.name)
                .filter(Boolean)
                .slice(0, 2);

              return (
                <article
                  className="ledger-card overflow-hidden rounded-lg"
                  key={business.id}
                >
                  <Link href={`/business/${business.slug}`}>
                    <div
                      className="h-28 border-b border-slate-200 bg-[#486b5a]"
                      style={{
                        backgroundImage: business.cover_image_url
                          ? `url(${business.cover_image_url})`
                          : undefined,
                        backgroundPosition: "center",
                        backgroundSize: "cover",
                      }}
                    />
                  </Link>
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <Link
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white/70 text-lg font-bold text-slate-700"
                        href={`/business/${business.slug}`}
                      >
                        {business.logo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            alt=""
                            className="h-full w-full rounded-md object-cover"
                            src={business.logo_url}
                          />
                        ) : (
                          business.name.slice(0, 2).toUpperCase()
                        )}
                      </Link>
                      <div>
                        <h3 className="text-xl font-semibold">{business.name}</h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {businessRegions.join(" / ") || "Florida waters"}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                      {business.description ||
                        "CatchLedger business profile with bookable charter discovery."}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-[0.08em]">
                      <span className="rounded-full bg-cyan-50 px-3 py-1 text-cyan-900">
                        {offerings.length} charter types
                      </span>
                      <span className="rounded-full bg-white/65 px-3 py-1 text-slate-600">
                        Ratings soon
                      </span>
                      <span className="rounded-full bg-white/65 px-3 py-1 text-slate-600">
                        Badges soon
                      </span>
                    </div>
                    {firstOffering && (
                      <p className="mt-3 text-sm font-semibold">
                        {firstOffering.title} - {formatDuration(firstOffering.duration_minutes)} -{" "}
                        {formatMoney(firstOffering.base_price)}
                      </p>
                    )}
                    <div className="mt-4 flex gap-2">
                      <Link
                        className="btn-secondary-ledger inline-flex h-10 flex-1 items-center justify-center rounded-md px-3 text-sm font-semibold"
                        href={`/business/${business.slug}`}
                      >
                        Profile
                      </Link>
                      <Link
                        className="btn-primary-ledger inline-flex h-10 flex-1 items-center justify-center rounded-md px-3 text-sm font-semibold"
                        href={`/book/${business.slug}`}
                      >
                        Book now
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredBusinesses.length === 0 && (
            <div className="ledger-card rounded-lg p-4 text-sm text-slate-600">
              No claimed CatchLedger businesses match this exact combination yet.
              Try toggling one fish off or broadening the charter search.
            </div>
          )}

          {filteredListings.length > 0 && (
            <section className="ledger-card rounded-lg p-4">
              <p className="ledger-label text-sm font-semibold">Directory leads</p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {filteredListings.slice(0, 6).map((listing) => (
                  <div
                    className="rounded-md border border-dashed border-slate-300 bg-white/45 p-3"
                    key={listing.id}
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
                      Unclaimed listing
                    </p>
                    <h3 className="mt-2 font-semibold">{listing.business_name}</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {listing.city || "Florida"}
                      {listing.state ? `, ${listing.state}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </section>
    </div>
  );
}
