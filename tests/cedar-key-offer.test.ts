import * as assert from "node:assert/strict";
import { test } from "node:test";

import { cedarKeyChamberCategories, cedarKeyChamberSource } from "../src/lib/cedar-key/chamber";
import { cedarKeyOffer } from "../src/lib/cedar-key/offer";
import {
  cedarKeyBeforeYouGoLinks,
  cedarKeyVisitorBasics,
  cedarKeyVisitorHelpLinks,
} from "../src/lib/cedar-key/visitor-basics";

test("Cedar Key guide is visitor-facing", () => {
  assert.equal(cedarKeyOffer.town, "Cedar Key");
  assert.equal(cedarKeyOffer.title, "Visitor trip guide");
  assert.equal(cedarKeyOffer.ctaLabel, "Explore the Cedar Key guide");
  assert.equal(cedarKeyOffer.highlights.length, 4);
  assert.ok(
    cedarKeyOffer.highlights.some(
      (item) => item.includes("best time to visit") || item.includes("Best time to visit"),
    ),
  );
  assert.ok(cedarKeyOffer.outcomes.some((item) => item.includes("guesswork")));
  assert.ok(cedarKeyOffer.nextSteps[1].includes("visitor-help"));
});

test("Cedar Key chamber seed data is present", () => {
  assert.equal(cedarKeyChamberSource.founded, "1983");
  assert.equal(cedarKeyChamberCategories.length, 3);
  assert.ok(
    cedarKeyChamberCategories[0].sampleListings.some((item) => item.name === "The Prickly Palm"),
  );
  assert.ok(
    cedarKeyChamberCategories[1].sampleListings.some((item) => item.name === "Hook'n It Charters"),
  );
  assert.ok(
    cedarKeyChamberCategories[2].sampleListings.some((item) => item.name === "Harbour Master Suites"),
  );
});

test("Cedar Key before-you-go layer is present", () => {
  assert.equal(cedarKeyBeforeYouGoLinks.length, 3);
  assert.equal(cedarKeyVisitorHelpLinks.length, 3);
  assert.equal(cedarKeyVisitorBasics.parking.title, "Parking");
  assert.equal(cedarKeyVisitorBasics.gettingAround.title, "Getting around");
  assert.equal(cedarKeyVisitorBasics.bestTimeToVisit.title, "Best time to visit");
  assert.equal(cedarKeyVisitorBasics.weatherAndSeasonality.title, "Weather and seasonality");
  assert.equal(cedarKeyVisitorBasics.accessibility.title, "Accessibility");
  assert.ok(cedarKeyVisitorBasics.parking.notes.some((item) => item.includes("chamber")));
  assert.ok(cedarKeyVisitorBasics.gettingAround.notes.some((item) => item.includes("Gulf Kart Company")));
  assert.ok(cedarKeyVisitorBasics.bestTimeToVisit.notes.some((item) => item.includes("events calendar")));
  assert.ok(cedarKeyVisitorBasics.weatherAndSeasonality.notes.some((item) => item.includes("forecast")));
  assert.ok(cedarKeyVisitorBasics.accessibility.notes.some((item) => item.includes("parking")));
});
