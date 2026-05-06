import { FeedLayout } from "@/components/social/feed-layout";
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
        <FeedLayout
          discoveryMode={discoveryMode}
          followedCaptainIds={followedCaptainIds}
          posts={posts}
          userId={user.id}
        />
      )}
    </div>
  );
}
