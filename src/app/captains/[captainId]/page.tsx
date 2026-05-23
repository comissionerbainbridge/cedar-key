import Link from "next/link";
import { notFound } from "next/navigation";
import { FollowButton } from "@/components/social/follow-button";
import { PublishedPostCard } from "@/components/social/published-post-card";
import { createClient } from "@/lib/supabase/server";
import { isFollowingCaptain } from "@/lib/services/follow-service";
import { getPublishedPostsForCaptain } from "@/lib/services/published-post-service";
import {
  getPublicCaptainCatchStats,
  getPublicCaptainProfile,
  getPublicCaptainVessels,
} from "@/lib/public-profile/public-profile-service";
import { isUuid } from "@/lib/utils/uuid";

type CaptainProfilePageProps = {
  params: Promise<{ captainId: string }>;
};

function displayName(profile: {
  business_name: null | string;
  captain_name: null | string;
}) {
  return profile.business_name || profile.captain_name || "Captain profile";
}

function formatDate(date: null | string) {
  if (!date) {
    return null;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export default async function CaptainProfilePage({
  params,
}: CaptainProfilePageProps) {
  const { captainId } = await params;

  if (!isUuid(captainId)) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [profile, vessels, catchStats, posts] = await Promise.all([
    getPublicCaptainProfile(supabase, captainId),
    getPublicCaptainVessels(supabase, captainId),
    getPublicCaptainCatchStats(supabase, captainId),
    getPublishedPostsForCaptain(supabase, captainId),
  ]);

  if (!profile) {
    notFound();
  }

  const signedIn = Boolean(user);
  const isOwnProfile = user?.id === captainId;
  const following =
    user && !isOwnProfile
      ? await isFollowingCaptain(supabase, user.id, captainId)
      : false;

  return (
    <main className="app-background text-slate-950">
      <header className="app-content border-b border-[#f0b429]/60 bg-[#071827]/95 text-[#f8f3e8] shadow-[0_14px_32px_rgba(7,24,39,0.32)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link className="brand-wordmark text-2xl font-bold text-[#f0b429]" href="/">
            CatchLedger
          </Link>
          <Link
            className="rounded-md border border-[#c8922e]/80 px-3 py-2 text-sm font-semibold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
            href="/sign-in"
          >
            Captain sign in
          </Link>
        </div>
      </header>
      <div className="app-content mx-auto max-w-6xl space-y-5 px-4 py-6">
        <section className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr] lg:items-start">
          <div className="page-hero">
            <p className="ledger-label text-sm font-semibold">
              CatchLedger Captain
            </p>
            <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
              {profile.profilePhotoSignedUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt={profile.captain_name || displayName(profile)}
                  className="h-32 w-32 rounded-lg border border-slate-200 bg-slate-100 object-cover shadow-sm"
                  decoding="async"
                  src={profile.profilePhotoSignedUrl}
                />
              ) : (
                <div className="flex h-32 w-32 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-500">
                  Captain
                </div>
              )}
              <h1 className="text-4xl font-semibold">
                {displayName(profile)}
              </h1>
            </div>
            <p className="mt-3 max-w-3xl text-lg leading-8 text-slate-700">
              {profile.profile_highlight ||
                (profile.home_port
                  ? `Documented charter proof from ${profile.home_port}.`
                  : "Documented catches, vessels, and trip proof collected through CatchLedger.")}
            </p>
            {profile.home_port && (
              <p className="mt-3 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                Home port / {profile.home_port}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <FollowButton
                captainId={captainId}
                isFollowing={following}
                isOwnProfile={isOwnProfile}
                signedIn={signedIn}
              />
              {profile.booking_url && (
                <Link
                  className="btn-primary-ledger flex h-11 items-center rounded-md px-4 text-sm font-semibold"
                  href={profile.booking_url}
                >
                  Book this captain
                </Link>
              )}
              {profile.website_url && (
                <Link
                  className="btn-secondary-ledger flex h-11 items-center rounded-md px-4 text-sm font-semibold"
                  href={profile.website_url}
                >
                  Visit website
                </Link>
              )}
            </div>
          </div>
          {catchStats[0] ? (
            <div className="ledger-card rounded-lg p-4">
              <p className="ledger-label text-sm font-semibold">
                Top documented catch
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                {catchStats[0].species}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {[
                  catchStats[0].trophy_weight
                    ? `${catchStats[0].trophy_weight} lb`
                    : null,
                  catchStats[0].trophy_length
                    ? `${catchStats[0].trophy_length} in`
                    : null,
                  formatDate(catchStats[0].trophy_trip_date),
                ]
                  .filter(Boolean)
                  .join(" - ") || "Documented trophy entry"}
              </p>
              {catchStats[0].trophyPhotoSignedUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt={`${catchStats[0].species} trophy catch`}
                  className="mt-4 aspect-video w-full rounded-md bg-slate-100 object-cover"
                  decoding="async"
                  loading="lazy"
                  src={catchStats[0].trophyPhotoSignedUrl}
                />
              ) : (
                <div className="mt-4 flex aspect-video items-center justify-center rounded-md bg-slate-100 text-sm font-medium text-slate-500">
                  Add linked catch photos to feature trophies
                </div>
              )}
            </div>
          ) : (
            <div className="ledger-card rounded-lg border-dashed p-4">
              <p className="ledger-label text-sm font-semibold">
                Documented catches
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Documented catch achievements appear here once this captain logs
                structured catch data.
              </p>
            </div>
          )}
        </section>

        <section className="ledger-card rounded-lg p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="ledger-label text-sm font-semibold">
                Activity
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                Posts from documented trips.
              </h2>
            </div>
            {isOwnProfile && (
              <Link
                className="btn-secondary-ledger flex h-10 items-center rounded-md px-4 text-sm font-semibold"
                href="/proof-library"
              >
                Open Ledger
              </Link>
            )}
          </div>
          {posts.length === 0 ? (
            <p className="mt-5 rounded-md bg-slate-50 p-4 text-sm text-slate-600">
              No CatchLedger posts have been published yet.
            </p>
          ) : (
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {posts.map((post) => (
                <PublishedPostCard
                  key={post.id}
                  post={post}
                  showCaptain={false}
                  showUnpublish={isOwnProfile}
                />
              ))}
            </div>
          )}
        </section>

        {profile.credentials && (
          <section className="ledger-card rounded-lg p-4">
            <p className="ledger-label text-sm font-semibold">
              Credentials
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              Documentation and experience.
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-slate-700">
              {profile.credentials}
            </p>
          </section>
        )}

        <section className="ledger-card rounded-lg p-4">
          <div>
            <p className="ledger-label text-sm font-semibold">
              Documented Catch History
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              Documented species proof.
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              These totals come from structured catch logs. Evidence is shown
              carefully so a captain&apos;s public profile backs up claims
              without overpromising.
            </p>
          </div>
          {catchStats.length === 0 ? (
            <p className="mt-5 rounded-md bg-slate-50 p-4 text-sm text-slate-600">
              No documented catches have been added yet.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {catchStats.map((stat) => (
                <div
                  className="group relative rounded-md border border-slate-200 bg-white/45 p-4"
                  key={stat.species}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold">{stat.species}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {stat.total_quantity} documented
                      </p>
                    </div>
                    <span className="rounded-md bg-cyan-50 px-2 py-1 text-xs font-semibold text-cyan-800">
                      Trophy
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {[
                      stat.trophy_weight ? `${stat.trophy_weight} lb` : null,
                      stat.trophy_length ? `${stat.trophy_length} in` : null,
                      formatDate(stat.trophy_trip_date),
                    ]
                      .filter(Boolean)
                      .join(" - ") || "No size entered yet"}
                  </p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Evidence:{" "}
                    {stat.trophyPhotoSignedUrl
                      ? "Photos + trip logs"
                      : "Trip logs"}
                  </p>
                  <div className="pointer-events-none absolute left-4 top-full z-20 mt-3 hidden w-72 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl group-hover:block group-focus:block">
                    {stat.trophyPhotoSignedUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={`${stat.species} trophy catch`}
                        className="aspect-video w-full bg-slate-100 object-cover"
                        decoding="async"
                        loading="lazy"
                        src={stat.trophyPhotoSignedUrl}
                      />
                    ) : (
                      <div className="flex aspect-video items-center justify-center bg-slate-100 px-4 text-center text-sm font-medium text-slate-500">
                        Link a catch photo to show the trophy preview
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="ledger-card rounded-lg p-4">
          <div>
            <p className="ledger-label text-sm font-semibold">
              Vessels
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              Under this captain&apos;s command.
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              Hover over a vessel name to preview the boat. Open the vessel page
              to review capacity, draft, purpose, and features.
            </p>
          </div>

          {vessels.length === 0 ? (
            <p className="mt-5 rounded-md bg-slate-50 p-4 text-sm text-slate-600">
              No public vessels have been added yet.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {vessels.map((vessel) => (
                <Link
                  className="group relative rounded-md border border-slate-200 bg-white/45 p-4 transition hover:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-100"
                  href={`/captains/${captainId}/vessels/${vessel.id}`}
                  key={vessel.id}
                >
                  <p className="text-xl font-semibold text-slate-950">
                    {vessel.name}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {[
                      vessel.vessel_type,
                      vessel.max_passengers
                        ? `${vessel.max_passengers} passengers`
                        : null,
                      vessel.draft ? `${vessel.draft} in draft` : null,
                    ]
                      .filter(Boolean)
                      .join(" - ") || "Details available"}
                  </p>
                  {vessel.features.length > 0 && (
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      {vessel.features.slice(0, 3).join(" / ")}
                    </p>
                  )}
                  <div className="pointer-events-none absolute left-4 top-full z-20 mt-3 hidden w-72 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl group-hover:block group-focus:block">
                    {vessel.photoSignedUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={vessel.photo_original_filename || vessel.name}
                        className="aspect-video w-full bg-slate-100 object-cover"
                        decoding="async"
                        loading="lazy"
                        src={vessel.photoSignedUrl}
                      />
                    ) : (
                      <div className="flex aspect-video items-center justify-center bg-slate-100 text-sm font-medium text-slate-500">
                        No vessel photo
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
