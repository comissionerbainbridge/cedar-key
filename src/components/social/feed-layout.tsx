import Link from "next/link";
import { FollowButton } from "@/components/social/follow-button";
import { PublishedPostCard } from "@/components/social/published-post-card";
import type { PublishedPostWithRelations } from "@/lib/services/published-post-service";

type HomeStat = {
  label: string;
  value: number;
};

type HomeProfile = {
  bio: string;
  displayName: string;
  email: string;
  homePort: null | string;
  photoUrl: null | string;
  publicProfileHref: null | string;
  username: null | string;
};

type FeedLayoutProps = {
  discoveryMode: boolean;
  followedCaptainIds: string[];
  posts: PublishedPostWithRelations[];
  profile: HomeProfile;
  stats: HomeStat[];
  userId: string;
};

const badgePlaceholders = [
  "First catch",
  "Ledger builder",
  "Crew favorite",
];

export function FeedLayout({
  discoveryMode,
  followedCaptainIds,
  posts,
  profile,
  stats,
  userId,
}: FeedLayoutProps) {
  const followedSet = new Set(followedCaptainIds);
  const profileInitials = profile.displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "CL";

  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(17rem,0.8fr)_minmax(0,2fr)]">
      <aside className="ledger-card rounded-lg p-4 lg:sticky lg:top-4 lg:self-start">
        <p className="ledger-label text-sm font-semibold">Your profile</p>
        <div className="mt-4 flex items-center gap-3">
          {profile.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={profile.displayName}
              className="h-16 w-16 rounded-md bg-slate-100 object-cover"
              decoding="async"
              loading="lazy"
              src={profile.photoUrl}
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-md bg-[#efe2c6] text-lg font-bold text-slate-600">
              {profileInitials}
            </div>
          )}
          <div>
            <h2 className="text-xl font-semibold">{profile.displayName}</h2>
            <p className="text-sm text-slate-600">
              {profile.username ? `@${profile.username}` : profile.email}
            </p>
            <p className="text-sm text-slate-600">
              {profile.homePort || "Home port not listed"}
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-600">{profile.bio}</p>

        <dl className="mt-5 grid grid-cols-2 gap-2 text-sm">
          {stats.map((stat) => (
            <div
              className="rounded-md border border-slate-200 bg-white/50 p-3"
              key={stat.label}
            >
              <dt className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
                {stat.label}
              </dt>
              <dd className="mt-1 text-2xl font-semibold text-slate-950">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 border-t border-slate-200 pt-4">
          <p className="font-semibold text-slate-950">Badges</p>
          <div className="mt-3 grid gap-2">
            {badgePlaceholders.map((badge) => (
              <div
                className="rounded-md border border-dashed border-[#c8922e]/60 bg-white/40 px-3 py-2 text-sm"
                key={badge}
              >
                <p className="font-semibold text-slate-800">{badge}</p>
                <p className="text-xs text-slate-500">Coming soon</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 border-t border-slate-200 pt-4">
          <Link
            className="btn-primary-ledger flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold"
            href="/settings"
          >
            Edit profile and photo
          </Link>
          <Link
            className="btn-secondary-ledger flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold"
            href="/proof-library"
          >
            Manage trip media
          </Link>
          {profile.publicProfileHref && (
            <Link
              className="btn-secondary-ledger flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold"
              href={profile.publicProfileHref}
            >
              View public profile
            </Link>
          )}
        </div>
      </aside>

      <div className="grid gap-4">
        {posts.length === 0 ? (
          <section className="ledger-card rounded-lg border-dashed p-6 text-center">
            <h2 className="text-xl font-semibold">No published posts yet.</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Published captain activity will appear here once drafts are shared
              to CatchLedger.
            </p>
          </section>
        ) : (
          posts.map((post) => (
            <PublishedPostCard
              followAction={
                discoveryMode && post.user_id !== userId ? (
                  <FollowButton
                    captainId={post.user_id}
                    isFollowing={followedSet.has(post.user_id)}
                    isOwnProfile={false}
                    signedIn
                  />
                ) : undefined
              }
              key={post.id}
              post={post}
            />
          ))
        )}
      </div>
    </section>
  );
}
