import {
  followCaptainAction,
  unfollowCaptainAction,
} from "@/lib/social/actions";

type FollowButtonProps = {
  captainId: string;
  isFollowing: boolean;
  isOwnProfile: boolean;
  signedIn: boolean;
};

export function FollowButton({
  captainId,
  isFollowing,
  isOwnProfile,
  signedIn,
}: FollowButtonProps) {
  if (isOwnProfile) {
    return null;
  }

  if (!signedIn) {
    return (
      <a
        className="btn-secondary-ledger flex h-11 items-center rounded-md px-4 text-sm font-semibold"
        href="/sign-in"
      >
        Sign in to follow
      </a>
    );
  }

  return (
    <form action={isFollowing ? unfollowCaptainAction : followCaptainAction}>
      <input name="captain_id" type="hidden" value={captainId} />
      <button
        className={`flex h-11 items-center rounded-md px-4 text-sm font-semibold ${
          isFollowing ? "btn-secondary-ledger" : "btn-primary-ledger"
        }`}
        type="submit"
      >
        {isFollowing ? "Following" : "Follow"}
      </button>
    </form>
  );
}
