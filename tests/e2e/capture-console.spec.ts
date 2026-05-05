import { expect, test } from "@playwright/test";

const demoEmail =
  process.env.E2E_DEMO_EMAIL ?? "eli-mercer@demo.catchledger.local";
const demoPassword = process.env.E2E_DEMO_PASSWORD ?? "CatchLedgerDemo!2026";

test("demo captain can reach the one-handed capture console on mobile", async ({
  page,
}) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(demoEmail);
  await page.getByLabel("Password").fill(demoPassword);
  await page.getByRole("button", { name: "Sign in" }).click();

  await page.waitForLoadState("networkidle");

  const authError = page.getByText(/invalid login credentials/i);
  if (await authError.isVisible().catch(() => false)) {
    test.skip(
      true,
      "Local Supabase rejected the demo credentials. Seed demo auth locally or provide E2E_DEMO_EMAIL/E2E_DEMO_PASSWORD.",
    );
  }

  await expect(page).toHaveURL(/\/dashboard|\/trips|\/onboarding/);
  test.skip(
    page.url().includes("/onboarding"),
    "Demo captain auth worked, but onboarding is incomplete in this local database.",
  );

  await page.goto("/trips");

  const href = await page.locator('a[href^="/trips/"]').evaluateAll((links) =>
    links
      .map((link) => link.getAttribute("href"))
      .find((candidate) => /^\/trips\/[0-9a-f-]+$/i.test(candidate ?? "")),
  );
  test.skip(
    !href,
    "No trips were available for this demo captain in the local database.",
  );
  expect(href).toMatch(/^\/trips\/[0-9a-f-]+$/i);

  await page.goto(`${href}/capture`);

  await expect(page.getByText("Live")).toBeVisible();
  await expect(page.getByRole("button", { name: /Photo/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Voice/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Notes/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Fish/i })).toBeVisible();

  const endTrip = page.getByRole("button", { name: /End trip/i });
  await expect(endTrip).toBeVisible();

  const viewport = page.viewportSize();
  const box = await endTrip.boundingBox();
  expect(viewport).not.toBeNull();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(60);
  expect(box!.y + box!.height).toBeGreaterThan(viewport!.height - 32);
});
