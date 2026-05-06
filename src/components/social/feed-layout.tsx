"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FollowButton } from "@/components/social/follow-button";
import { PublishedPostCard } from "@/components/social/published-post-card";
import type { PublishedPostWithRelations } from "@/lib/services/published-post-service";

type FeedLayoutProps = {
  discoveryMode: boolean;
  followedCaptainIds: string[];
  posts: PublishedPostWithRelations[];
  userId: string;
};

function captainName(post: PublishedPostWithRelations) {
  return (
    post.captain.business_name ||
    post.captain.captain_name ||
    "CatchLedger captain"
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function FeedLayout({
  discoveryMode,
  followedCaptainIds,
  posts,
  userId,
}: FeedLayoutProps) {
  const followedSet = useMemo(
    () => new Set(followedCaptainIds),
    [followedCaptainIds],
  );
  const [activePostId, setActivePostId] = useState(posts[0]?.id ?? "");
  const activePost = posts.find((post) => post.id === activePostId) ?? posts[0];

  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <aside className="ledger-card rounded-lg p-4 lg:sticky lg:top-4 lg:self-start">
        {activePost ? (
          <div>
            <p className="ledger-label text-sm font-semibold">Active post</p>
            <div className="mt-4 flex items-center gap-3">
              {activePost.captain.profile_photo_signed_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt={captainName(activePost)}
                  className="h-14 w-14 rounded-md bg-slate-100 object-cover"
                  src={activePost.captain.profile_photo_signed_url}
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-md bg-[#efe2c6] text-sm font-bold text-slate-600">
                  CL
                </div>
              )}
              <div>
                <h2 className="text-xl font-semibold">
                  {captainName(activePost)}
                </h2>
                <p className="text-sm text-slate-600">
                  {activePost.captain.home_port || "Home port not listed"}
                </p>
              </div>
            </div>

            <dl className="mt-5 grid gap-3 text-sm">
              <div className="rounded-md border border-slate-200 bg-white/50 p-3">
                <dt className="font-semibold text-slate-950">Region or city</dt>
                <dd className="mt-1 text-slate-600">
                  {activePost.trip?.launch_location ||
                    activePost.captain.home_port ||
                    "Not listed"}
                </dd>
              </div>
              <div className="rounded-md border border-slate-200 bg-white/50 p-3">
                <dt className="font-semibold text-slate-950">Trip</dt>
                <dd className="mt-1 text-slate-600">
                  {activePost.trip
                    ? `${formatDate(activePost.trip.trip_date)} - ${
                        activePost.trip.trip_type
                      }`
                    : "No trip attached"}
                </dd>
              </div>
              <div className="rounded-md border border-slate-200 bg-white/50 p-3">
                <dt className="font-semibold text-slate-950">Species</dt>
                <dd className="mt-1 text-slate-600">
                  {activePost.trip?.actual_species || "Not listed"}
                </dd>
              </div>
              <div className="rounded-md border border-slate-200 bg-white/50 p-3">
                <dt className="font-semibold text-slate-950">Vessel</dt>
                <dd className="mt-1 text-slate-600">
                  Vessel details are not attached to this post yet.
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap gap-2">
              {discoveryMode && activePost.user_id !== userId && (
                <FollowButton
                  captainId={activePost.user_id}
                  isFollowing={followedSet.has(activePost.user_id)}
                  isOwnProfile={false}
                  signedIn
                />
              )}
              {activePost.captain.booking_url && (
                <Link
                  className="btn-primary-ledger flex h-10 items-center rounded-md px-4 text-sm font-semibold"
                  href={activePost.captain.booking_url}
                >
                  Book
                </Link>
              )}
              <Link
                className="btn-secondary-ledger flex h-10 items-center rounded-md px-4 text-sm font-semibold"
                href={`/captains/${activePost.user_id}`}
              >
                Profile
              </Link>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-600">Hover a post to see details.</p>
        )}
      </aside>

      <div className="grid gap-4">
        {posts.map((post) => (
          <div
            key={post.id}
            onFocus={() => setActivePostId(post.id)}
            onMouseEnter={() => setActivePostId(post.id)}
          >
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
              post={post}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
