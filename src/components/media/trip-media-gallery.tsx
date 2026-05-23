import {
  deleteMediaAction,
  markBestShotMediaAction,
  markHeroMediaAction,
} from "@/lib/media/actions";
import type { MediaAssetWithUrl } from "@/lib/services/media-service";

type TripMediaGalleryProps = {
  assets: MediaAssetWithUrl[];
  tripId: string;
};

function formatBytes(bytes: number | null) {
  if (!bytes) {
    return "";
  }

  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function MediaPreview({ asset }: { asset: MediaAssetWithUrl }) {
  if (!asset.signedUrl) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-md bg-slate-100 text-sm text-slate-500">
        Signed URL unavailable
      </div>
    );
  }

  if (asset.media_type === "video") {
    return (
      <video
        className="aspect-video w-full rounded-md bg-slate-950 object-cover"
        controls
        preload="metadata"
        src={asset.signedUrl}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={asset.original_filename}
      className="aspect-video w-full rounded-md bg-slate-100 object-cover"
      decoding="async"
      loading="lazy"
      src={asset.signedUrl}
    />
  );
}

function FlagForm({
  action,
  assetId,
  disabled,
  label,
  tripId,
}: {
  action: (formData: FormData) => Promise<void>;
  assetId: string;
  disabled: boolean;
  label: string;
  tripId: string;
}) {
  return (
    <form action={action}>
      <input name="trip_id" type="hidden" value={tripId} />
      <input name="media_asset_id" type="hidden" value={assetId} />
      <button
        className="h-10 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-700 disabled:bg-slate-100 disabled:text-slate-400"
        disabled={disabled}
        type="submit"
      >
        {label}
      </button>
    </form>
  );
}

export function TripMediaGallery({ assets, tripId }: TripMediaGalleryProps) {
  if (assets.length === 0) {
    return (
      <section className="ledger-card rounded-lg border-dashed p-6 text-center">
        <h2 className="text-xl font-semibold">No media attached yet.</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Upload a few proof shots from this trip so later content has real
          evidence behind it.
        </p>
      </section>
    );
  }

  return (
    <section className="grid gap-4 sm:grid-cols-2">
      {assets.map((asset) => (
        <article
          className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
          key={asset.id}
        >
          <MediaPreview asset={asset} />
          <div className="mt-3 flex flex-wrap gap-2">
            {asset.is_hero && (
              <span className="rounded-md bg-cyan-50 px-2 py-1 text-xs font-semibold text-cyan-800">
                Crew
              </span>
            )}
            {asset.is_best_shot && (
              <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">
                Best catch
              </span>
            )}
            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
              {asset.media_type}
            </span>
            {asset.size_bytes && (
              <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                {formatBytes(asset.size_bytes)}
              </span>
            )}
          </div>
          <p className="mt-3 truncate text-sm font-medium text-slate-800">
            {asset.original_filename}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <FlagForm
              action={markHeroMediaAction}
              assetId={asset.id}
              disabled={asset.is_hero}
              label="Set crew"
              tripId={tripId}
            />
            <FlagForm
              action={markBestShotMediaAction}
              assetId={asset.id}
              disabled={asset.is_best_shot}
              label="Set best catch"
              tripId={tripId}
            />
            <form action={deleteMediaAction}>
              <input name="trip_id" type="hidden" value={tripId} />
              <input name="media_asset_id" type="hidden" value={asset.id} />
              <button
                className="h-10 rounded-md border border-red-200 px-3 text-sm font-medium text-red-700"
                type="submit"
              >
                Delete
              </button>
            </form>
          </div>
        </article>
      ))}
    </section>
  );
}
