import {
  deleteGeneratedContentAction,
  markGeneratedContentCopiedAction,
  regenerateContentAction,
  saveGeneratedContentAction,
} from "@/lib/content/actions";
import { GENERATION_SPECS } from "@/lib/content/content-generation-service";
import type { GeneratedContent } from "@/lib/services/generated-content-service";
import type { MediaAssetWithUrl } from "@/lib/services/media-service";
import type { PublishedPost } from "@/lib/services/published-post-service";
import { CopyDraftButton } from "@/components/content/copy-draft-button";
import { ShareActions } from "@/components/content/share-actions";
import {
  publishGeneratedContentAction,
  unpublishPostAction,
} from "@/lib/social/actions";

type GeneratedContentPanelProps = {
  drafts: GeneratedContent[];
  mediaAssets: MediaAssetWithUrl[];
  publishedPosts: PublishedPost[];
  tripId: string;
};

function getKindForDraft(draft: GeneratedContent) {
  if (draft.content_type === "trip_recap") {
    return "trip_recap";
  }

  if (draft.content_type === "followup_message") {
    return "followup_message";
  }

  if (draft.platform === "instagram") {
    return "instagram_caption";
  }

  return "facebook_post";
}

function formatStatus(status: string) {
  return status.replace("_", " ");
}

function getSuggestedMedia(
  draft: GeneratedContent,
  mediaAssets: MediaAssetWithUrl[],
) {
  const crew = mediaAssets.find((asset) => asset.is_hero);
  const bestCatch = mediaAssets.find((asset) => asset.is_best_shot);
  const fallback = mediaAssets[0];

  if (draft.content_type === "trip_recap") {
    return [crew, bestCatch, fallback]
      .filter((asset): asset is MediaAssetWithUrl => Boolean(asset))
      .filter(
        (asset, index, assets) =>
          assets.findIndex((candidate) => candidate.id === asset.id) === index,
      );
  }

  if (draft.content_type === "followup_message") {
    return [crew || bestCatch || fallback].filter(
      (asset): asset is MediaAssetWithUrl => Boolean(asset),
    );
  }

  if (draft.platform === "instagram") {
    return [bestCatch || crew || fallback].filter(
      (asset): asset is MediaAssetWithUrl => Boolean(asset),
    );
  }

  return [bestCatch || crew || fallback].filter(
    (asset): asset is MediaAssetWithUrl => Boolean(asset),
  );
}

function getMediaLabel(asset: MediaAssetWithUrl) {
  if (asset.is_best_shot) {
    return "Best catch";
  }

  if (asset.is_hero) {
    return "Crew";
  }

  return "Trip media";
}

function SuggestedMedia({
  assets,
}: Readonly<{
  assets: MediaAssetWithUrl[];
}>) {
  if (assets.length === 0) {
    return (
      <p className="mt-4 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">
        Add trip photos to include suggested media with this format.
      </p>
    );
  }

  return (
    <div className="mt-4">
      <p className="text-sm font-medium text-slate-700">Suggested media</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {assets.map((asset) => (
          <div
            className="rounded-md border border-slate-200 bg-slate-50 p-2"
            key={asset.id}
          >
            {asset.signedUrl && asset.media_type === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={asset.original_filename}
                className="aspect-video w-full rounded bg-white object-cover"
                decoding="async"
                loading="lazy"
                src={asset.signedUrl}
              />
            ) : (
              <div className="flex aspect-video items-center justify-center rounded bg-slate-200 text-sm text-slate-600">
                {asset.media_type === "video" ? "Video" : "Media"}
              </div>
            )}
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-cyan-800">
                {getMediaLabel(asset)}
              </span>
              <span className="truncate text-xs text-slate-500">
                {asset.original_filename}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GeneratedContentPanel({
  drafts,
  mediaAssets,
  publishedPosts,
  tripId,
}: GeneratedContentPanelProps) {
  if (drafts.length === 0) {
    return (
      <section className="ledger-card rounded-lg border-dashed p-6 text-center">
        <h2 className="text-xl font-semibold">No drafts yet.</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Generate a draft from the trip record, then edit or copy it here.
        </p>
      </section>
    );
  }

  return (
    <section className="grid gap-4">
      {drafts.map((draft) => {
        const kind = getKindForDraft(draft);
        const copyFormId = `copy-${draft.id}`;
        const suggestedMedia = getSuggestedMedia(draft, mediaAssets);
        const publishedPost = publishedPosts.find(
          (post) =>
            post.generated_content_id === draft.id &&
            post.status === "published",
        );

        return (
          <article
            className="ledger-card rounded-lg p-4"
            key={draft.id}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-cyan-700">
                  {GENERATION_SPECS[kind].label}
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  {draft.title || "Untitled draft"}
                </h3>
                <p className="mt-1 text-sm capitalize text-slate-500">
                  {draft.platform} · {formatStatus(draft.status)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <form action={regenerateContentAction}>
                  <input name="trip_id" type="hidden" value={tripId} />
                  <input name="kind" type="hidden" value={kind} />
                  <button
                    className="h-10 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-700"
                    type="submit"
                  >
                    Regenerate
                  </button>
                </form>
                <form action={markGeneratedContentCopiedAction} id={copyFormId}>
                  <input name="trip_id" type="hidden" value={tripId} />
                  <input name="content_id" type="hidden" value={draft.id} />
                </form>
                <CopyDraftButton body={draft.body} formId={copyFormId} />
                <ShareActions draft={draft} />
                {publishedPost ? (
                  <form action={unpublishPostAction}>
                    <input name="post_id" type="hidden" value={publishedPost.id} />
                    <input name="trip_id" type="hidden" value={tripId} />
                    <button
                      className="h-10 rounded-md border border-[#d97941]/50 px-3 text-sm font-medium text-[#9f4e24]"
                      type="submit"
                    >
                      Unpublish
                    </button>
                  </form>
                ) : (
                  <form action={publishGeneratedContentAction}>
                    <input name="trip_id" type="hidden" value={tripId} />
                    <input name="content_id" type="hidden" value={draft.id} />
                    <button
                      className="h-10 rounded-md border border-[#f0b429] bg-[#f0b429] px-3 text-sm font-bold text-black"
                      type="submit"
                    >
                      Publish to CatchLedger
                    </button>
                  </form>
                )}
                <form action={deleteGeneratedContentAction}>
                  <input name="trip_id" type="hidden" value={tripId} />
                  <input name="content_id" type="hidden" value={draft.id} />
                  <button
                    className="h-10 rounded-md border border-red-200 px-3 text-sm font-medium text-red-700"
                    type="submit"
                  >
                    Delete
                  </button>
                </form>
              </div>
            </div>
            <SuggestedMedia assets={suggestedMedia} />
            <form action={saveGeneratedContentAction} className="mt-4 space-y-3">
              <input name="trip_id" type="hidden" value={tripId} />
              <input name="content_id" type="hidden" value={draft.id} />
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Title</span>
                <input
                  className="mt-2 h-11 w-full rounded-md border border-slate-300 px-3 text-base outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                  defaultValue={draft.title ?? ""}
                  name="title"
                  type="text"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Draft</span>
                <textarea
                  className="mt-2 min-h-52 w-full rounded-md border border-slate-300 px-3 py-3 text-base leading-7 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                  defaultValue={draft.body}
                  name="body"
                />
              </label>
              <button
                className="h-10 rounded-md px-4 text-sm font-semibold btn-primary-ledger"
                type="submit"
              >
                Save edits
              </button>
            </form>
          </article>
        );
      })}
    </section>
  );
}
