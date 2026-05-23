import Link from "next/link";
import type { PublishedPostWithRelations } from "@/lib/services/published-post-service";
import { unpublishPostAction } from "@/lib/social/actions";

type PublishedPostCardProps = {
  followAction?: React.ReactNode;
  post: PublishedPostWithRelations;
  showCaptain?: boolean;
  showUnpublish?: boolean;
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

function formatContentType(post: PublishedPostWithRelations) {
  if (post.platform === "instagram") {
    return "Instagram caption";
  }

  if (post.platform === "facebook") {
    return "Facebook post";
  }

  if (post.content_type === "followup_message") {
    return "Customer follow-up";
  }

  if (post.content_type === "trip_recap") {
    return "Trip recap";
  }

  return "CatchLedger post";
}

export function PublishedPostCard({
  followAction,
  post,
  showCaptain = true,
  showUnpublish = false,
}: PublishedPostCardProps) {
  const shareUrl = `/captains/${post.user_id}`;

  return (
    <article className="ledger-card overflow-hidden rounded-lg">
      {post.media?.signedUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={post.media.original_filename}
          className="aspect-video w-full bg-slate-100 object-cover"
          decoding="async"
          loading="lazy"
          src={post.media.signedUrl}
        />
      ) : (
        <div className="flex aspect-video w-full items-center justify-center bg-[#efe2c6] text-sm font-semibold text-slate-600">
          Published CatchLedger post
        </div>
      )}
      <div className="p-4">
        {showCaptain && (
          <Link
            className="flex items-center gap-3"
            href={`/captains/${post.user_id}`}
          >
            {post.captain.profile_photo_signed_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={captainName(post)}
                className="h-10 w-10 rounded-md bg-slate-100 object-cover"
                decoding="async"
                loading="lazy"
                src={post.captain.profile_photo_signed_url}
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-500">
                CL
              </div>
            )}
            <div>
              <p className="font-semibold text-slate-950">{captainName(post)}</p>
              <p className="text-xs text-slate-500">
                {post.captain.home_port || "CatchLedger captain"}
              </p>
            </div>
          </Link>
        )}
        {followAction && <div className="mt-3">{followAction}</div>}
        <div className={showCaptain ? "mt-4" : ""}>
          <p className="ledger-label text-xs font-semibold">
            {formatContentType(post)}
          </p>
          {post.title && (
            <h3 className="mt-2 text-xl font-semibold">{post.title}</h3>
          )}
          <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-slate-700">
            {post.body}
          </p>
        </div>
        {post.trip && (
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-md bg-[#efe2c6] px-2 py-1 text-xs font-semibold text-[#6f6048]">
              {formatDate(post.trip.trip_date)}
            </span>
            <span className="rounded-md bg-[#efe2c6] px-2 py-1 text-xs font-semibold text-[#6f6048]">
              {post.trip.trip_type}
            </span>
            {post.trip.actual_species && (
              <span className="rounded-md bg-[#486b5a]/15 px-2 py-1 text-xs font-semibold text-[#486b5a]">
                {post.trip.actual_species}
              </span>
            )}
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {post.captain.booking_url && (
            <Link
              className="btn-primary-ledger flex h-10 items-center rounded-md px-4 text-sm font-semibold"
              href={post.captain.booking_url}
            >
              Book this captain
            </Link>
          )}
          <Link
            className="btn-secondary-ledger flex h-10 items-center rounded-md px-4 text-sm font-semibold"
            href={shareUrl}
          >
            Share profile
          </Link>
          {showUnpublish && (
            <form action={unpublishPostAction}>
              <input name="post_id" type="hidden" value={post.id} />
              <input name="captain_id" type="hidden" value={post.user_id} />
              <input name="trip_id" type="hidden" value={post.trip_id} />
              <button
                className="h-10 rounded-md border border-[#d97941]/50 px-4 text-sm font-semibold text-[#9f4e24]"
                type="submit"
              >
                Unpublish
              </button>
            </form>
          )}
        </div>
      </div>
    </article>
  );
}
