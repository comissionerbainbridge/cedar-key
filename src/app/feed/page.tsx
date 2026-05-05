import { FollowButton } from "@/components/social/follow-button";
import { PublishedPostCard } from "@/components/social/published-post-card";
import { getFollowedCaptainIds } from "@/lib/services/follow-service";
import {
  getPublicDiscoveryPosts,
  getPublishedFeedForCaptains,
} from "@/lib/services/published-post-service";
import { createClient } from "@/lib/supabase/server";

export default async function FeedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const followedCaptainIds = await getFollowedCaptainIds(supabase, user.id);
  const followedSet = new Set(followedCaptainIds);
  const posts =
    followedCaptainIds.length > 0
      ? await getPublishedFeedForCaptains(supabase, followedCaptainIds)
      : await getPublicDiscoveryPosts(supabase);
  const discoveryMode = followedCaptainIds.length === 0;

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <p className="ledger-label text-sm font-semibold">
          Feed
        </p>
        <h1 className="mt-2 text-3xl font-semibold">
          {discoveryMode ? "Discover captain activity." : "Captain activity."}
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
          {discoveryMode
            ? "Follow captains to build a personalized CatchLedger feed."
            : "Published proof and posts from captains you follow."}
        </p>
      </section>

      {posts.length === 0 ? (
        <section className="ledger-card rounded-lg border-dashed p-6 text-center">
          <h2 className="text-xl font-semibold">No published posts yet.</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Published captain activity will appear here once drafts are shared
            to CatchLedger.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {posts.map((post) => (
            <PublishedPostCard
              followAction={
                discoveryMode && post.user_id !== user.id ? (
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
          ))}
        </section>
      )}
    </div>
  );
}
