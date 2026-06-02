import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cedarKeyListings,
  getCedarKeyListingBySlug,
  getCedarKeyListingsByCategory,
  getCedarKeyPremiumListings,
} from "../src/lib/cedar-key";

test("Cedar Key guide ships exactly nine listings with three per category", () => {
  assert.equal(cedarKeyListings.length, 9);
  for (const category of ["stay", "eat", "do"] as const) {
    assert.equal(getCedarKeyListingsByCategory(category).length, 3);
  }
});

test("Cedar Key guide keeps three premium placements", () => {
  assert.equal(getCedarKeyPremiumListings().length, 3);
  assert.deepEqual(
    getCedarKeyPremiumListings().map((listing) => listing.slug),
    ["cedar-harbor-house", "mangrove-table", "cedar-key-kayak-launch"],
  );
});

test("Cedar Key listing lookup resolves the expected detail route slug", () => {
  const listing = getCedarKeyListingBySlug("cedar-harbor-house");
  assert.ok(listing);
  assert.equal(listing?.title, "Cedar Harbor House");
  assert.equal(listing?.category, "stay");
});
