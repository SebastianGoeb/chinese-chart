import { expect, test } from "@playwright/test";

// Block third-party requests (e.g. the STKaiti web font in index.css) so the
// screenshots never depend on an external host being reachable.
test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname !== "localhost",
    (route) => route.abort(),
  );
});

test("words page", async ({ page }) => {
  await page.goto("/chinese-chart/words");
  await expect(page.getByRole("heading", { name: "New HSK" })).toBeVisible();
  await expect(page).toHaveScreenshot("words.png");
});

test("level 1 page", async ({ page }) => {
  await page.goto("/chinese-chart/levels/1");
  await expect(page.getByText("爱好").first()).toBeVisible();
  await expect(page).toHaveScreenshot("level-1.png");
});
