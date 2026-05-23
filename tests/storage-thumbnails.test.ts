import assert from "node:assert/strict";
import test from "node:test";
import { buildThumbnailPath } from "../src/lib/storage/media-thumbnails";
import { shouldCreateStorageThumbnail } from "../src/lib/storage/thumbnail-upload";

test("buildThumbnailPath creates a sibling webp thumbnail path", () => {
  assert.equal(
    buildThumbnailPath("user-id/trip-id/original-photo.png"),
    "user-id/trip-id/original-photo.thumb.webp",
  );
  assert.equal(
    buildThumbnailPath("user-id/profile-photo"),
    "user-id/profile-photo.thumb.webp",
  );
});

test("shouldCreateStorageThumbnail accepts static image types only", () => {
  assert.equal(shouldCreateStorageThumbnail("image/jpeg"), true);
  assert.equal(shouldCreateStorageThumbnail("image/png"), true);
  assert.equal(shouldCreateStorageThumbnail("image/webp"), true);
  assert.equal(shouldCreateStorageThumbnail("image/gif"), false);
  assert.equal(shouldCreateStorageThumbnail("video/mp4"), false);
  assert.equal(shouldCreateStorageThumbnail(null), false);
});
