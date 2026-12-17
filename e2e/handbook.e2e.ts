// Every test here is a section of the handbook (docs/). The screenshots it
// takes are the baselines the handbook embeds, so the docs can't drift from
// the app: if the UI changes, these tests fail until the baselines (and the
// prose around them) are updated. See docs/development/maintaining.md.
//
// Each test asserts on roles and text first, and only then takes the
// screenshot. The assertions are what gate behaviour; the screenshot
// documents it.

import { expect, test, type Page } from "@playwright/test";

const BASE = "/chinese-chart";

// Block third-party requests (e.g. a font CDN) so the
// screenshots never depend on an external host being reachable.
test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname !== "localhost",
    (route) => route.abort(),
  );
});

const shot = (page: Page, name: string) =>
  expect(page).toHaveScreenshot(`${name}.png`);

const levelHeading = (page: Page, level: number) =>
  page.getByRole("heading", { level: 2, name: new RegExp(`^Level ${level} `) });

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

test.describe("navigation", () => {
  test("the root URL redirects to the HSK page", async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page).toHaveURL(`${BASE}/words`);
  });

  test("the top bar switches between the three screens", async ({ page }) => {
    await page.goto(`${BASE}/words`);

    await page.getByRole("link", { name: "Levels" }).click();
    await expect(page).toHaveURL(`${BASE}/levels/1`);

    await page.getByRole("link", { name: "Compare" }).click();
    await expect(page).toHaveURL(`${BASE}/compare`);

    await page.getByRole("link", { name: "HSK" }).click();
    await expect(page).toHaveURL(`${BASE}/words`);
  });
});

// ---------------------------------------------------------------------------
// HSK page (/words)
// ---------------------------------------------------------------------------

test.describe("HSK page", () => {
  test("lists the six levels", async ({ page }) => {
    await page.goto(`${BASE}/words`);
    await expect(page.getByRole("heading", { name: "New HSK" })).toBeVisible();
    for (let level = 1; level <= 6; level++) {
      await expect(
        page.getByRole("link", { name: String(level), exact: true }),
      ).toBeVisible();
    }
    await shot(page, "words");
  });

  test("a level tile opens the Levels page scrolled to that level", async ({
    page,
  }) => {
    await page.goto(`${BASE}/words`);
    await page.getByRole("link", { name: "4", exact: true }).click();
    await expect(page).toHaveURL(`${BASE}/levels/4`);
    await expect(levelHeading(page, 4)).toBeInViewport();
    await shot(page, "level-4");
  });
});

// ---------------------------------------------------------------------------
// Levels page (/levels/:level)
// ---------------------------------------------------------------------------

test.describe("Levels page", () => {
  test("shows every word of every level, with progress per level", async ({
    page,
  }) => {
    await page.goto(`${BASE}/levels/1`);
    await expect(levelHeading(page, 1)).toContainText("/ 500");
    await expect(page.getByText("爱好", { exact: true })).toBeAttached();
    await shot(page, "level-1");
  });

  test("tapping a word opens its pinyin and meaning, tapping away closes it", async ({
    page,
  }) => {
    await page.goto(`${BASE}/levels/1`);
    // 衣服 is in the first row of Level 1 on every screen size.
    await page.getByText("衣服", { exact: true }).click();
    await expect(page.getByText("yīfu")).toBeVisible();
    await expect(page.getByText("clothes")).toBeVisible();
    await shot(page, "word-popup");

    // Anywhere outside the popup (the dimmed overlay) closes it again.
    await page.mouse.click(5, 300);
    await expect(page.getByText("clothes")).toBeHidden();
  });

  test("the filter narrows the words by Chinese, pinyin or English", async ({
    page,
  }) => {
    await page.goto(`${BASE}/levels/1`);
    await expect(levelHeading(page, 1)).toBeVisible();

    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByRole("heading", { name: "Filter" })).toBeVisible();
    await shot(page, "filter-open");

    await page.getByRole("textbox").fill("hobby");
    await expect(page.getByText("爱好", { exact: true })).toBeVisible();
    await expect(page.getByText("衣服", { exact: true })).toBeHidden();
    await shot(page, "filter-results");

    // The same button closes the panel; the filter stays applied.
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByRole("heading", { name: "Filter" })).toBeHidden();
    await expect(page.getByText("衣服", { exact: true })).toBeHidden();

    // Known limitation (documented in docs/levels.md): reopening the panel
    // shows an empty box although the filter is still applied. Typing
    // something and deleting it clears the filter.
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByRole("textbox")).toHaveValue("");
    await expect(page.getByText("衣服", { exact: true })).toBeHidden();
    await page.getByRole("textbox").fill("a");
    await page.getByRole("textbox").fill("");
    await expect(page.getByText("衣服", { exact: true })).toBeVisible();
  });

  test("settings switch between the old and the new HSK word lists", async ({
    page,
  }) => {
    await page.goto(`${BASE}/levels/1`);
    await expect(levelHeading(page, 1)).toContainText("/ 500");

    await page.getByRole("button", { name: "Settings" }).click();
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
    await shot(page, "settings-open");

    await page.getByRole("button", { name: "Old", exact: true }).click();
    await expect(levelHeading(page, 1)).toContainText("/ 150");
    await shot(page, "settings-old-hsk");

    await page.getByRole("button", { name: "New", exact: true }).click();
    await expect(levelHeading(page, 1)).toContainText("/ 500");
  });
});

// ---------------------------------------------------------------------------
// Compare page (/compare)
// ---------------------------------------------------------------------------

test.describe("Compare page", () => {
  const [left, right] = ["first", "second"] as const;
  const select = (page: Page, which: typeof left | typeof right) =>
    page.getByRole("combobox").nth(which === left ? 0 : 1);

  test("starts by comparing New HSK with itself", async ({ page }) => {
    await page.goto(`${BASE}/compare`);
    await expect(select(page, left)).toHaveValue("new_hsk");
    await expect(select(page, right)).toHaveValue("new_hsk");
    // Level 1 has 500 rows but 497 distinct words; all 497 sit in Level 1 on
    // both sides, so that is the first cell on the diagonal.
    await expect(
      page.getByRole("cell", { name: "497", exact: true }),
    ).toBeVisible();
    await shot(page, "compare");
  });

  test("compares New HSK levels with word-frequency ranks", async ({
    page,
  }) => {
    await page.goto(`${BASE}/compare`);
    await select(page, right).selectOption("subtlex");
    await expect(
      page.getByRole("columnheader", { name: "100000", exact: true }),
    ).toBeVisible();
    await shot(page, "compare-subtlex");
  });

  test("the swap button exchanges the two sides", async ({ page }) => {
    await page.goto(`${BASE}/compare`);
    await select(page, right).selectOption("subtlex");
    await page.getByRole("button", { name: "Swap datasets" }).click();
    await expect(select(page, left)).toHaveValue("subtlex");
    await expect(select(page, right)).toHaveValue("new_hsk");
    await expect(
      page.getByRole("columnheader", { name: "6", exact: true }),
    ).toBeVisible();
    await shot(page, "compare-swapped");
  });
});
