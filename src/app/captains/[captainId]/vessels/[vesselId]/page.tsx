import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getPublicCaptainProfile,
  getPublicCaptainVessel,
} from "@/lib/public-profile/public-profile-service";
import { isUuid } from "@/lib/utils/uuid";

type PublicVesselPageProps = {
  params: Promise<{ captainId: string; vesselId: string }>;
};

function displayName(profile: {
  business_name: null | string;
  captain_name: null | string;
}) {
  return profile.business_name || profile.captain_name || "Captain profile";
}

function Detail({
  label,
  value,
}: Readonly<{ label: string; value?: null | number | string }>) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-base font-medium text-slate-950">
        {value || "Not listed"}
      </p>
    </div>
  );
}

export default async function PublicVesselPage({
  params,
}: PublicVesselPageProps) {
  const { captainId, vesselId } = await params;

  if (!isUuid(captainId) || !isUuid(vesselId)) {
    notFound();
  }

  const supabase = await createClient();
  const [profile, vessel] = await Promise.all([
    getPublicCaptainProfile(supabase, captainId),
    getPublicCaptainVessel(supabase, captainId, vesselId),
  ]);

  if (!profile || !vessel) {
    notFound();
  }

  return (
    <main className="app-background text-slate-950">
      <header className="app-content border-b border-[#f0b429]/60 bg-[#071827]/95 text-[#f8f3e8] shadow-[0_14px_32px_rgba(7,24,39,0.32)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link className="brand-wordmark text-2xl font-bold text-[#f0b429]" href="/">
            CatchLedger
          </Link>
          <Link
            className="rounded-md border border-[#c8922e]/80 px-3 py-2 text-sm font-semibold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
            href={`/captains/${captainId}`}
          >
            Back to captain
          </Link>
        </div>
      </header>
      <div className="app-content mx-auto max-w-6xl space-y-5 px-4 py-6">
        <section className="page-hero">
          <p className="ledger-label text-sm font-semibold">
            {displayName(profile)} / Vessels
          </p>
          <h1 className="mt-2 text-4xl font-semibold">{vessel.name}</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            A thorough vessel profile helps customers understand what kind of
            trip they are booking before they step aboard.
          </p>
        </section>

        {vessel.photoSignedUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt={vessel.photo_original_filename || vessel.name}
            className="max-h-[520px] w-full rounded-lg bg-slate-100 object-cover shadow-sm"
            decoding="async"
            src={vessel.photoSignedUrl}
          />
        )}

        <section className="grid gap-4 ledger-card rounded-lg p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Type" value={vessel.vessel_type} />
          <Detail label="Max passengers" value={vessel.max_passengers} />
          <Detail
            label="Draft"
            value={vessel.draft ? `${vessel.draft} inches` : null}
          />
          <Detail label="Home port" value={profile.home_port} />
        </section>

        <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <div className="ledger-card rounded-lg p-4">
            <h2 className="text-2xl font-semibold">What to expect</h2>
            <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-slate-700">
              {vessel.purpose ||
                "This captain has not added a detailed vessel description yet."}
            </p>
          </div>
          <div className="ledger-card rounded-lg p-4">
            <h2 className="text-2xl font-semibold">Features</h2>
            {vessel.features.length === 0 ? (
              <p className="mt-3 text-sm leading-6 text-slate-600">
                No vessel features listed yet.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {vessel.features.map((feature) => (
                  <span
                    className="rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700"
                    key={feature}
                  >
                    {feature}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          {profile.booking_url && (
            <Link
              className="flex h-11 items-center rounded-md px-4 text-sm font-semibold btn-primary-ledger"
              href={profile.booking_url}
            >
              Book this captain
            </Link>
          )}
          <Link
            className="flex h-11 items-center rounded-md px-4 text-sm font-semibold btn-secondary-ledger"
            href={`/captains/${captainId}`}
          >
            View captain profile
          </Link>
        </div>
      </div>
    </main>
  );
}
