import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cedarKeyListings,
  getCedarKeyListingBySlug,
  getCedarKeyListingsByCategory,
  getCedarKeyPremiumListings,
  buildCedarKeyInquiryHref,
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

test("Cedar Key inquiry link pre-fills a stronger business lead capture message", () => {
  const href = buildCedarKeyInquiryHref({ category: "stay", listingTitle: "Cedar Harbor House" });
  assert.match(href, /^mailto:hello@catchledger\.com\?/);
  assert.ok(href.includes("subject=Cedar%20Key%20premium%20listing%20inquiry%3A%20Cedar%20Harbor%20House"));
  assert.ok(href.includes("Category%3A%20Stay"));
  assert.ok(href.includes("Launch%20offer%3A%20Founding%20partner%20rate%3A%20%2449%2Fmo"));
  assert.ok(href.includes("Please%20send%20the%20launch%20details%2C%20sample%20layout%2C%20and%20next%20steps."));
});
