import Link from "next/link";
import { FeedLayout } from "@/components/social/feed-layout";
import { getDashboardStats } from "@/lib/dashboard/dashboard-service";
import { getFollowedCaptainIds } from "@/lib/services/follow-service";
import { getRecentProofTrips } from "@/lib/proof/proof-library-service";
import {
  getPublicDiscoveryPosts,
  getPublishedFeedForCaptains,
} from "@/lib/services/published-post-service";
import { createClient } from "@/lib/supabase/server";
import {
  getProfile,
  getProfileDisplayName,
  getProfilePhotoSignedUrl,
} from "@/lib/services/profile-service";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import { getOpenTasks } from "@/lib/services/task-service";
import { getRecentTrips } from "@/lib/services/trip-service";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function formatTaskDate(date: string | null) {
  if (!date) {
    return "No due date";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

const workspaceLinks = [
  {
    body: "Manage trip offerings, weekly windows, and customer booking requests.",
    href: "/calendar",
    title: "Booking Calendar",
  },
  {
    body: "Browse the public region pages that organize discovery and directory listings.",
    href: "/regions",
    title: "Regions",
  },
  {
    body: "See the species taxonomy behind documented catch history and search.",
    href: "/species",
    title: "Species",
  },
  {
    body: "Invite first mates to help collect photos, notes, catches, and voice logs.",
    href: "/crew",
    title: "Crew",
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [
    profile,
    businessContext,
    recentTrips,
    openTasks,
    recentProof,
    stats,
    followedCaptainIds,
  ] =
    await Promise.all([
    getProfile(supabase, user.id),
    getActiveBusinessContext(supabase, user.id),
    getRecentTrips(supabase, user.id, 4),
    getOpenTasks(supabase, user.id, 4),
    getRecentProofTrips(supabase, user.id, 3),
    getDashboardStats(supabase, user.id),
    getFollowedCaptainIds(supabase, user.id),
  ]);

  const posts =
    followedCaptainIds.length > 0
      ? await getPublishedFeedForCaptains(supabase, followedCaptainIds)
      : await getPublicDiscoveryPosts(supabase);
  const discoveryMode = followedCaptainIds.length === 0;
  const profilePhotoSignedUrl = await getProfilePhotoSignedUrl(
    supabase,
    profile,
  );
  const displayName = businessContext?.business.name ?? getProfileDisplayName(profile, user);
  const quickStats = [
    { label: "Trips", value: stats.tripsThisMonth },
    { label: "Drafts", value: stats.generatedTrips },
    { label: "Reminders", value: stats.openTasks },
    { label: "Customers", value: stats.customerCount },
    { label: "Catch rows", value: stats.catchEntryCount },
  ];
  const profileSummary =
    profile?.angler_bio ||
    profile?.profile_highlight ||
    profile?.favorite_fish_tale ||
    "Build your CatchLedger profile with trip proof, media, and captain activity.";

  return (
    <div className="space-y-6">
      <section className="ledger-card rounded-lg p-6">
        <p className="ledger-label text-sm font-semibold">
          Home
        </p>
        <h1 className="mt-3 text-3xl font-semibold">Welcome, {displayName}.</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          Start with the next trip, then turn the record into content, customer
          memory, and reusable ledger proof while it is still fresh.
        </p>
        {businessContext && (
          <p className="mt-3 text-sm font-medium text-cyan-800">
            Operating as {businessContext.member.role.replaceAll("_", " ")} for{" "}
            {businessContext.business.name}.
          </p>
        )}
        <div className="mt-5 grid gap-2 sm:grid-cols-5">
          {quickStats.map((stat) => (
            <div
              className="rounded-md border border-slate-200 bg-white/45 px-3 py-2"
              key={stat.label}
            >
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
                {stat.label}
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-950">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          {businessContext ? (
            <Link
              className="btn-primary-ledger flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold"
              href="/trips/new"
            >
              Log a trip
            </Link>
          ) : (
            <Link
              className="btn-primary-ledger flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold"
              href="/onboarding/business"
            >
              Create charter business
            </Link>
          )}
          {businessContext && (
            <>
              <Link
                className="btn-secondary-ledger flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold"
                href="/proof-library"
              >
                Open Ledger
              </Link>
              <Link
                className="btn-secondary-ledger flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold"
                href="/customers"
              >
                Customers
              </Link>
              <Link
                className="btn-secondary-ledger flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold"
                href={`/captains/${user.id}`}
              >
                View public profile
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">Activity feed</p>
          <h2 className="mt-2 text-xl font-semibold">
            {discoveryMode ? "Discover captain activity." : "Captain activity."}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {discoveryMode
              ? "Follow captains to build a personalized CatchLedger feed."
              : "Published proof and posts from captains you follow."}
          </p>
        </div>
        <FeedLayout
          discoveryMode={discoveryMode}
          followedCaptainIds={followedCaptainIds}
          posts={posts}
          profile={{
            bio: profileSummary,
            displayName: getProfileDisplayName(profile, user),
            email: user.email ?? user.id,
            homePort: profile?.home_port ?? null,
            photoUrl: profilePhotoSignedUrl,
            publicProfileHref: businessContext ? `/captains/${user.id}` : null,
            username: profile?.username ?? null,
          }}
          stats={quickStats}
          userId={user.id}
        />
      </section>

      <section className="ledger-card rounded-lg p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="ledger-label text-sm font-semibold">
              Attention
            </p>
            <h2 className="mt-2 text-xl font-semibold">Open reminders</h2>
          </div>
          <Link className="text-sm font-medium text-cyan-800" href="/reminders">
            View all
          </Link>
        </div>
        {openTasks.length === 0 ? (
          <p className="mt-4 text-sm leading-6 text-slate-600">
            No open reminders. Generate trip content or create one manually.
          </p>
        ) : (
          <div className="mt-4 grid gap-3">
            {openTasks.map((task) => (
            <Link
                className="rounded-md border border-slate-200 bg-white/45 p-3 transition hover:border-cyan-700"
                href={task.trips ? `/trips/${task.trips.id}` : "/reminders"}
                key={task.id}
              >
                <p className="text-sm font-semibold capitalize text-cyan-700">
                  {task.task_type.replaceAll("_", " ")}
                </p>
                <p className="mt-1 font-medium">{task.title}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {task.trips
                    ? `${task.trips.trip_date} - ${task.trips.trip_type}`
                    : "No linked trip"}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  Due: {formatTaskDate(task.due_at)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {businessContext && (
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="ledger-card rounded-lg p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Recent trips</h2>
            <Link className="text-sm font-medium text-cyan-800" href="/proof-library">
              View all
            </Link>
          </div>
          {recentTrips.length === 0 ? (
            <div className="mt-4 rounded-md border border-dashed border-slate-300 p-4">
              <p className="text-sm leading-6 text-slate-600">
                No trips logged yet. Start with the trip you remember most
                clearly.
              </p>
              <Link
                className="btn-primary-ledger mt-3 inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold"
                href="/trips/new"
              >
                Log first trip
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-3">
              {recentTrips.map((trip) => (
                <Link
                  className="rounded-md border border-slate-200 bg-white/45 p-3 transition hover:border-cyan-700"
                  href={`/trips/${trip.id}`}
                  key={trip.id}
                >
                  <p className="text-sm font-semibold text-cyan-700">
                    {formatDate(trip.trip_date)}
                  </p>
                  <p className="mt-1 font-medium">
                    {trip.trip_type} from {trip.launch_location}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {trip.actual_species ||
                      trip.target_species ||
                      "Species not added"}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="ledger-card rounded-lg p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Recent Ledger</h2>
            <Link
              className="text-sm font-medium text-cyan-800"
              href="/proof-library"
            >
              Open Ledger
            </Link>
          </div>
          {recentProof.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-slate-600">
              Ledger cards appear after trips are logged. Add media and catch
              entries to make them more useful.
            </p>
          ) : (
            <div className="mt-4 grid gap-3">
              {recentProof.map((trip) => (
                <Link
                  className="grid grid-cols-[88px_1fr] gap-3 rounded-md border border-slate-200 bg-white/45 p-2 transition hover:border-cyan-700"
                  href={`/trips/${trip.id}`}
                  key={trip.id}
                >
                  {trip.heroMedia?.signedUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={trip.heroMedia.originalFilename}
                      className="h-20 w-[88px] rounded-md bg-slate-100 object-cover"
                      src={trip.heroMedia.signedUrl}
                    />
                  ) : (
                    <div className="flex h-20 w-[88px] items-center justify-center rounded-md bg-slate-100 text-xs font-medium text-slate-500">
                      No image
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-cyan-700">
                      {formatDate(trip.trip_date)}
                    </p>
                    <p className="mt-1 font-medium">
                      {trip.trip_type} from {trip.launch_location}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {trip.catchEntries.length > 0
                        ? trip.catchEntries
                            .map((entry) => `${entry.quantity} ${entry.species}`)
                            .join(", ")
                        : trip.actual_species ||
                          trip.target_species ||
                          "No catch details"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
      )}

      <section className="ledger-card rounded-lg p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="ledger-label text-sm font-semibold">
              Workspace areas
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              Booking, discovery, and crew tools
            </h2>
          </div>
          <Link className="text-sm font-medium text-cyan-800" href="/settings">
            Profile settings
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {workspaceLinks
            .filter((item) => businessContext || ["/regions", "/species"].includes(item.href))
            .map((item) => (
              <Link
                className="rounded-md border border-slate-200 bg-white/55 p-3 transition hover:border-cyan-700"
                href={item.href}
                key={item.href}
              >
                <h3 className="font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.body}
                </p>
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
