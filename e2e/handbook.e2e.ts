// Every test here is a section of the handbook (docs/). The screenshots it
// takes are the baselines the handbook embeds, so the docs can't drift from
// the app: if the UI changes, these tests fail until the baselines (and the
// prose around them) are updated. See docs/development/maintaining.md.
//
// Each test asserts on roles and text first, and only then takes the
// screenshot. The assertions are what gate behaviour; the screenshot
// documents it.

import { expect, test as base, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const storageKey = "chinese-chart:known-words";

const readWords = (file: string) =>
  readFileSync(file, "utf8")
    .split("\n")
    .slice(1)
    .filter((line) => line !== "")
    .map((line) => line.split("\t"))
    .map(([level, , chinese, sense, pinyin]) => ({
      level: Number(level),
      chinese,
      sense,
      pinyin,
      key: sense === "" ? chinese : `${chinese}-${sense}`,
    }));

const hskWords = readWords("public/new_hsk.tsv");
const oldHskWords = readWords("public/old_hsk.tsv");

/** How many rows of `level` are words someone who knows up to `known` has met. */
const knownRows = (level: number, known: number) => {
  const words = new Set(
    hskWords.filter((w) => w.level <= known).map((w) => w.key),
  );
  return hskWords.filter((w) => w.level === level && words.has(w.key)).length;
};

/** The saved words of someone who knows HSK levels 1 up to `level`. */
const knownUpTo = (level: number) =>
  JSON.stringify({
    format: "chinese-chart-known-words",
    version: 1,
    words: hskWords.filter((w) => w.level <= level).map((w) => w.key),
  });

// Everyone but a first-time visitor has said what they know, so most tests
// start as someone who knows HSK 1 (Level 1 shows 100%, the rest 0%).
const test = base.extend<{ visitor: "returning" | "first-time" }>({
  visitor: ["returning", { option: true }],
  page: async ({ page, visitor }, use) => {
    if (visitor === "returning") {
      await page.addInitScript(
        ([key, saved]) => {
          // Only the first page load: a reload must keep what the test saved.
          if (localStorage.getItem(key) === null) {
            localStorage.setItem(key, saved);
          }
        },
        [storageKey, knownUpTo(1)],
      );
    }
    await use(page);
  },
});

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

const levelHeading = (page: Page, level: number | string) =>
  page.getByRole("heading", { level: 2, name: new RegExp(`^Level ${level} `) });

/** The tile of a word. Only words near the screen are on the page. */
const wordTile = (page: Page, level: number | string, word: string) =>
  levelHeading(page, level)
    .locator("xpath=..")
    .getByText(word, { exact: true });

/** Scrolls down, half a screen at a time, until the word is on the page. */
const scrollToWord = (page: Page, level: number | string, word: string) =>
  expect(async () => {
    if ((await wordTile(page, level, word).count()) === 0) {
      await page.evaluate(() => window.scrollBy(0, innerHeight / 2));
    }
    await expect(wordTile(page, level, word)).toBeAttached({ timeout: 100 });
  }).toPass({ intervals: [0], timeout: 20_000 });

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

test.describe("navigation", () => {
  test("the root URL redirects to the HSK page", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL("/words");
  });

  test("the top bar switches between the three screens", async ({ page }) => {
    await page.goto("/words");

    await page.getByRole("link", { name: "Levels" }).click();
    await expect(page).toHaveURL("/levels/1");

    await page.getByRole("link", { name: "Compare" }).click();
    await expect(page).toHaveURL("/compare");

    await page.getByRole("link", { name: "HSK" }).click();
    await expect(page).toHaveURL("/words");
  });
});

test("the settings open from every tab", async ({ page }) => {
  for (const url of ["/words", "/levels/1", "/compare", "/known"]) {
    await page.goto(url);
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
  }
});

test("the top bar fits on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/words");
  await expect(
    page.getByRole("button", { name: "Settings", exact: true }),
  ).toBeInViewport({ ratio: 1 });
});

// ---------------------------------------------------------------------------
// HSK page (/words)
// ---------------------------------------------------------------------------

test.describe("HSK page", () => {
  test("lists the levels, with levels 7 to 9 as one tile", async ({ page }) => {
    await page.goto("/words");
    await expect(page.getByRole("heading", { name: "HSK 3.0" })).toBeVisible();
    for (const name of ["1", "2", "3", "4", "5", "6", "7–9"]) {
      await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
    }
    await shot(page, "words");
  });

  test("a level tile opens the Levels page scrolled to that level", async ({
    page,
  }) => {
    await page.goto("/words");
    await page.getByRole("link", { name: "4", exact: true }).click();
    await expect(page).toHaveURL("/levels/4");
    await expect(levelHeading(page, 4)).toBeInViewport();
    await shot(page, "level-4");
  });

  test("the 7–9 tile opens the advanced levels, which are one list", async ({
    page,
  }) => {
    await page.goto("/words");
    await page.getByRole("link", { name: "7–9", exact: true }).click();
    await expect(page).toHaveURL("/levels/7");
    await expect(levelHeading(page, "7–9")).toBeInViewport();
    await expect(levelHeading(page, "7–9")).toContainText("/ 5600");
  });
});

// ---------------------------------------------------------------------------
// Levels page (/levels/:level)
// ---------------------------------------------------------------------------

test.describe("Levels page", () => {
  test("shows every word of every level, with progress per level", async ({
    page,
  }) => {
    await page.goto("/levels/1");
    await expect(levelHeading(page, 1)).toContainText("/ 300");
    await shot(page, "level-1");

    // Every one of them passes by when scrolling through the level.
    const seen = new Set<string>();
    const words = hskWords.filter((w) => w.level === 1).map((w) => w.chinese);
    await expect(async () => {
      const tiles = levelHeading(page, 1).locator("xpath=..");
      for (const word of await tiles.locator(".font-kaiti").allTextContents()) {
        seen.add(word);
      }
      await page.evaluate(() => window.scrollBy(0, innerHeight / 2));
      expect(words.filter((word) => !seen.has(word))).toEqual([]);
    }).toPass({ intervals: [50], timeout: 20_000 });
  });

  test("scrolling far and fast fills the screen, with few tiles on the page", async ({
    page,
  }) => {
    await page.goto("/levels/1");
    await expect(levelHeading(page, 1)).toBeVisible();
    const tiles = page.locator(".font-kaiti");
    /** How many of 9 points across the screen have a word under them. */
    const filled = () =>
      page.evaluate(() => {
        const box = document.querySelector("#level-7 .grid")!.parentElement!;
        const { left, width } = box.getBoundingClientRect();
        return [0.3, 0.5, 0.7].flatMap((y) =>
          [0.2, 0.5, 0.8].filter((x) =>
            // a point can be in the gap between tiles: look a bit around it
            [0, 10, 20, 30].some((d) =>
              document
                .elementsFromPoint(left + width * x + d, innerHeight * y + d)
                .some((element) => element.classList.contains("font-kaiti")),
            ),
          ),
        ).length;
      });

    // 10 screens per frame for a second, then stop in the middle of 7–9.
    await page.evaluate(async () => {
      for (let i = 0; i < 60; i++) {
        window.scrollBy(0, innerHeight * 10 * (i % 20 < 10 ? 1 : -1));
        await new Promise(requestAnimationFrame);
      }
      const level = document.querySelector("#level-7")!;
      window.scrollTo(0, level.getBoundingClientRect().top + scrollY + 20_000);
    });
    await expect.poll(filled).toBe(9);
    expect(await tiles.count()).toBeLessThan(500);
  });

  test("an open word stays open when you scroll away and back", async ({
    page,
  }) => {
    await page.goto("/levels/1");
    await page.getByText("衣服", { exact: true }).click();
    await page.evaluate(() => window.scrollBy(0, 20_000));
    await expect(levelHeading(page, 1)).not.toBeInViewport();
    await expect(page.getByText("clothes")).toBeAttached();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.getByText("clothes")).toBeInViewport();
  });

  test("tapping a word opens its pinyin and meaning, tapping away closes it", async ({
    page,
  }) => {
    await page.goto("/levels/1");
    // 衣服 is in the first row of Level 1 on every screen size.
    await page.getByText("衣服", { exact: true }).click();
    await expect(page.getByText("yīfu")).toBeVisible();
    await expect(page.getByText("clothes")).toBeVisible();
    const checkbox = page.getByRole("checkbox", { name: "I know this word" });
    await expect(checkbox).toBeChecked();
    // Filled with the colour of known words, so the white tick is visible.
    await expect(checkbox).toHaveCSS("background-color", "rgb(63, 125, 96)");
    await shot(page, "word-popup");

    // Anywhere outside the popup (the dimmed overlay) closes it again.
    await page.mouse.click(5, 300);
    await expect(page.getByText("clothes")).toBeHidden();
  });

  test("the checkbox in the panel marks a word as known", async ({ page }) => {
    // A Level 2 word that appears once in the lists, so it is easy to find.
    const word = hskWords.find(
      (w) =>
        w.level === 2 &&
        hskWords.filter((x) => x.chinese === w.chinese).length === 1,
    )!.chinese;
    await page.goto("/levels/2");
    // A few Level 2 words also appear in Level 1, so they are known already.
    const before = knownRows(2, 1);
    await expect(levelHeading(page, 2)).toContainText(` ${before} / `);

    await scrollToWord(page, 2, word);
    await wordTile(page, 2, word).click();
    await page.getByRole("checkbox", { name: "I know this word" }).check();
    await expect(levelHeading(page, 2)).toContainText(` ${before + 1} / `);
    await shot(page, "word-checked");

    // It is remembered after reloading the page.
    await page.reload();
    await expect(levelHeading(page, 2)).toContainText(` ${before + 1} / `);
    await scrollToWord(page, 2, word);
    await wordTile(page, 2, word).click();
    await page.getByRole("checkbox", { name: "I know this word" }).uncheck();
    await expect(levelHeading(page, 2)).toContainText(` ${before} / `);
  });

  test("marking mode toggles words with a single tap each", async ({
    page,
  }) => {
    await page.goto("/levels/1");
    await expect(levelHeading(page, 1)).toContainText("300 / 300");
    const tiles = levelHeading(page, 1)
      .locator("xpath=..")
      .locator(".font-kaiti");
    const button = page.getByRole("button", { name: "Mark words" });
    const hint = page.getByText("Tap words to mark them known or unknown");

    await button.click();
    await expect(hint).toBeVisible();
    for (const i of [0, 1, 2, 5]) {
      await tiles.nth(i).click();
    }
    await expect(levelHeading(page, 1)).toContainText("296 / 300");
    await tiles.nth(5).click();
    await expect(levelHeading(page, 1)).toContainText("297 / 300");
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await shot(page, "mark-words");

    // Switched off, a tap looks the word up again. The marks are kept.
    await button.click();
    await expect(hint).toBeHidden();
    await tiles.nth(0).click();
    await expect(
      page.getByRole("checkbox", { name: "I know this word" }),
    ).not.toBeChecked();
    await page.reload();
    await expect(levelHeading(page, 1)).toContainText("297 / 300");
  });

  test("a tile sinks in while pressed, and changes only on release", async ({
    page,
    hasTouch,
  }) => {
    await page.goto("/levels/1");
    await page.getByRole("button", { name: "Mark words" }).click();
    const tile = page.getByText("衣服", { exact: true });
    const box = (await tile.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];

    // A finger on tablet and phone, the mouse on the computer.
    const cdp = await page.context().newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      touchPoints: { x: number; y: number }[],
    ) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    const press = async () => {
      if (hasTouch) {
        await touch("touchStart", [{ x, y }]);
      } else {
        await page.mouse.move(x, y);
        await page.mouse.down();
      }
    };
    const release = () => (hasTouch ? touch("touchEnd", []) : page.mouse.up());
    const slideAway = async () => {
      for (const moved of [20, 60, 100, 140]) {
        if (hasTouch) {
          await touch("touchMove", [{ x, y: y - moved }]);
        } else {
          await page.mouse.move(x, y - moved);
        }
      }
    };

    await press();
    await expect(tile).toHaveCSS("scale", "0.85");
    await expect(levelHeading(page, 1)).toContainText("300 / 300");
    await release();
    await expect(tile).toHaveCSS("scale", "none");
    await expect(levelHeading(page, 1)).toContainText("299 / 300");

    // Moving away, or scrolling, before letting go changes nothing.
    await press();
    await expect(tile).toHaveCSS("scale", "0.85");
    await slideAway();
    await expect(tile).toHaveCSS("scale", "none");
    await release();
    await expect(levelHeading(page, 1)).toContainText("299 / 300");
  });

  test("words that share a headword are known one by one", async ({ page }) => {
    // 点 is a measure word in Level 1 and a verb in Level 2: two words.
    const second = hskWords.find(
      (w) =>
        w.level === 2 &&
        w.sense !== "" &&
        w.sense !== w.pinyin &&
        hskWords.some(
          (x) => x.level === 1 && x.chinese === w.chinese && x.sense !== "",
        ),
    )!;
    await page.goto("/levels/2");
    const before = knownRows(2, 1);
    await expect(levelHeading(page, 2)).toContainText(` ${before} / `);

    // Level 1 is all known, and that includes its 点, but this one is not.
    await scrollToWord(page, 2, second.chinese);
    await wordTile(page, 2, second.chinese).click();
    await expect(page.getByText(`· ${second.sense}`)).toBeVisible();
    await expect(
      page.getByRole("checkbox", { name: "I know this word" }),
    ).not.toBeChecked();
    await shot(page, "word-sense");

    await page.getByRole("checkbox", { name: "I know this word" }).check();
    await expect(levelHeading(page, 2)).toContainText(` ${before + 1} / `);
    await expect(levelHeading(page, 1)).toContainText("300 / 300");
  });

  test("the filter narrows the words by Chinese, pinyin or English", async ({
    page,
  }) => {
    await page.goto("/levels/1");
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
    await page.goto("/levels/1");
    await expect(levelHeading(page, 1)).toContainText("/ 300");

    await page.getByRole("button", { name: "Settings", exact: true }).click();
    const sidebar = page.getByRole("dialog", { name: "Settings" });
    await expect(sidebar).toBeInViewport({ ratio: 1 });
    await shot(page, "settings-open");

    await page.getByRole("button", { name: "HSK 2.0", exact: true }).click();
    await expect(levelHeading(page, 1)).toContainText("/ 150");
    await shot(page, "settings-old-hsk");

    await page.getByRole("button", { name: "HSK 3.0", exact: true }).click();
    await expect(levelHeading(page, 1)).toContainText("/ 300");
    await expect(sidebar).toBeVisible();
  });

  test("the settings close with the cross, Escape or a tap next to them", async ({
    page,
  }) => {
    await page.goto("/levels/1");
    const sidebar = page.getByRole("dialog", { name: "Settings" });
    const closeWith = {
      cross: () => page.getByRole("button", { name: "Close settings" }).click(),
      escape: () => page.keyboard.press("Escape"),
      // The left edge is never covered, and there is a word under this point.
      tapNextToIt: () => page.mouse.click(30, 200),
    };
    for (const close of Object.values(closeWith)) {
      await page.getByRole("button", { name: "Settings", exact: true }).click();
      await expect(sidebar).toBeVisible();
      await close();
      await expect(sidebar).toBeHidden();
    }
    // The tap only closed the settings, it did not open the word.
    await expect(page.getByRole("checkbox")).toHaveCount(0);
  });
});

test.describe("Levels page zoom", () => {
  const settings = (page: Page) =>
    page.getByRole("button", { name: "Settings", exact: true }).click();
  const closeSettings = (page: Page) =>
    page.getByRole("button", { name: "Close settings" }).click();
  const zoomTo = (page: Page, zoom: string) =>
    page.getByRole("button", { name: zoom, exact: true }).click();

  /** How many words are next to each other, and on the screen in total. */
  const countWords = (page: Page) =>
    page.locator(".grid > div > .font-kaiti").evaluateAll((tiles) => {
      const boxes = tiles.map((tile) => tile.getBoundingClientRect());
      return {
        perRow: boxes.filter((box) => box.top === boxes[0].top).length,
        onScreen: boxes.filter((b) => b.top >= 0 && b.bottom <= innerHeight)
          .length,
      };
    });

  test("zooming out shows hundreds of words at once", async ({
    page,
  }, testInfo) => {
    const perRow = { desktop: 8, tablet: 6, mobile: 4 }[testInfo.project.name]!;
    await page.goto("/levels/1");
    await expect(levelHeading(page, 1)).toBeVisible();
    expect((await countWords(page)).perRow).toBe(perRow);

    await settings(page);
    await zoomTo(page, "50%");
    expect((await countWords(page)).perRow).toBe(perRow * 2);
    await closeSettings(page);
    await shot(page, "zoom-50");

    await settings(page);
    await zoomTo(page, "25%");
    await closeSettings(page);
    const words = await countWords(page);
    expect(words.perRow).toBe(perRow * 4);
    expect(words.onScreen).toBeGreaterThan(300);
    await shot(page, "zoom-25");

    // Words still open with a tap.
    await page.getByText("衣服", { exact: true }).click();
    await expect(page.getByText("clothes")).toBeInViewport();
    await shot(page, "zoom-word-popup");
  });

  test("at 5% every level is on one screen, filled as far as you know it", async ({
    page,
  }) => {
    // Knows levels 1 and 2, 60% of level 3 and 25% of level 4.
    const share: Record<number, number> = { 1: 1, 2: 1, 3: 0.6, 4: 0.25 };
    const words = hskWords
      .filter((w) => {
        const level = hskWords.filter((x) => x.level === w.level);
        return level.indexOf(w) < level.length * (share[w.level] ?? 0);
      })
      .map((w) => w.key);
    await page.goto("/levels/1");
    await page.evaluate(
      ([key, words]) =>
        localStorage.setItem(
          key as string,
          JSON.stringify({
            format: "chinese-chart-known-words",
            version: 1,
            words,
          }),
        ),
      [storageKey, words],
    );
    await page.reload();
    await expect(levelHeading(page, 1)).toBeVisible();
    await settings(page);
    await zoomTo(page, "5%");
    await closeSettings(page);

    await expect(
      page.getByRole("img", { name: "300 of 300 words known" }),
    ).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("img", { name: /of 5600/ })).toBeInViewport({
      ratio: 0.99,
    });
    // The first title is not hidden behind the top bar.
    const bar = (await page.getByRole("navigation").first().boundingBox())!;
    const title = (await levelHeading(page, 1).boundingBox())!;
    expect(title.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
    await expect(page.getByText("衣服", { exact: true })).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Mark words" }),
    ).toBeDisabled();
    await shot(page, "zoom-5");
  });

  test("zooming keeps your place", async ({ page }) => {
    await page.goto("/levels/4");
    await expect(levelHeading(page, 4)).toBeInViewport();
    /** How far through Level 4 the top of the screen is, from 0 to 1. */
    const place = () =>
      page.locator("#level-4").evaluate((level) => {
        const box = level.getBoundingClientRect();
        return -box.top / box.height;
      });
    await page.locator("#level-4").evaluate((level) => {
      const box = level.getBoundingClientRect();
      window.scrollBy(0, box.top + box.height / 2);
    });
    await settings(page);
    for (const zoom of ["25%", "50%", "100%"]) {
      await zoomTo(page, zoom);
      await expect.poll(place).toBeCloseTo(0.5, 1);
    }
  });
});

// ---------------------------------------------------------------------------
// Known words page (/known)
// ---------------------------------------------------------------------------

test.describe("Known words page", () => {
  const apply = (page: Page) =>
    page.getByRole("button", { name: "Apply" }).click();
  const level = (page: Page, name: string) =>
    page.getByRole("combobox", { name: /every word up to/ }).selectOption(name);
  const startFrom = (page: Page, name: string) =>
    page.getByRole("combobox", { name: /Start from/ }).selectOption(name);

  test.describe("on the first visit", () => {
    test.use({ visitor: "first-time" });

    test("every page starts by asking what you know, and the answer sets your words", async ({
      page,
    }) => {
      await page.goto("/words");
      await expect(page).toHaveURL("/known");
      await expect(page.getByText("Welcome!")).toBeVisible();
      await expect(page.getByRole("button", { name: "Merge" })).toBeHidden();
      await level(page, "Level 2");
      await shot(page, "known-words-first-visit");

      await apply(page);
      await expect(page).toHaveURL("/levels/1");
      await expect(levelHeading(page, 1)).toContainText("300 / 300");
      await expect(levelHeading(page, 2)).toContainText("/ 200");
      await expect(levelHeading(page, 2)).toContainText("100%");
      // Words that are in several levels count in each of them.
      await expect(levelHeading(page, 3)).toContainText(
        ` ${knownRows(3, 2)} / `,
      );
    });

    test("the list you start from decides what the level means", async ({
      page,
    }) => {
      // HSK 2.0 level 4 is not HSK 3.0 level 4, and the page is told which.
      await page.goto("/known");
      await expect(
        page.getByRole("combobox", { name: /Start from/ }),
      ).toHaveValue("1");
      await startFrom(page, "HSK 2.0");
      await level(page, "Level 4");
      await apply(page);

      // The Levels tab still shows HSK 3.0, with what the old levels 1-4 cover.
      const known = new Set(
        oldHskWords.filter((w) => w.level <= 4).map((w) => w.key),
      );
      await expect(levelHeading(page, 5)).toContainText(
        ` ${hskWords.filter((w) => w.level === 5 && known.has(w.key)).length} / `,
      );
      await expect(levelHeading(page, 1)).toContainText(
        ` ${hskWords.filter((w) => w.level === 1 && known.has(w.key)).length} / 300`,
      );

      // Levels 7 to 9 exist only in HSK 3.0.
      await page.goto("/known");
      await expect(
        page.getByRole("option", { name: "Level 7–9" }),
      ).toBeAttached();
      await startFrom(page, "HSK 2.0");
      await expect(page.getByRole("option", { name: "Level 7–9" })).toHaveCount(
        0,
      );
    });

    test("you can start with nothing known", async ({ page }) => {
      await page.goto("/levels/1");
      await apply(page);
      await expect(levelHeading(page, 1)).toContainText(" 0 / 300");
    });
  });

  test("merging adds a level to the words you know", async ({ page }) => {
    await page.goto("/levels/1");
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByRole("link", { name: /Known words/ }).click();
    await expect(page).toHaveURL("/known");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByText(/You know/)).toBeVisible();
    await shot(page, "known-words");

    await level(page, "Level 2");
    await page.getByRole("button", { name: "Merge" }).click();
    await apply(page);
    await expect(levelHeading(page, 1)).toContainText("300 / 300");
    await expect(levelHeading(page, 2)).toContainText("100%");
  });

  test("replacing swaps the words you know for the level", async ({ page }) => {
    await page.goto("/known");
    await level(page, "none yet");
    await page.getByRole("button", { name: "Replace" }).click();
    await apply(page);
    await expect(levelHeading(page, 1)).toContainText(" 0 / 300");
  });

  test("a backup file restores your words", async ({ page }, testInfo) => {
    await page.goto("/known");
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export" }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("hsk-chart-known-words.json");
    const saved = testInfo.outputPath("backup.json");
    await file.saveAs(saved);

    // Forget everything, then restore it.
    await level(page, "none yet");
    await page.getByRole("button", { name: "Replace" }).click();
    await apply(page);
    await expect(levelHeading(page, 1)).toContainText(" 0 / 300");

    await page.goto("/known");
    await page.getByLabel("Backup file").setInputFiles(saved);
    await expect(levelHeading(page, 1)).toContainText("300 / 300");
  });

  test("a file that is not a backup is refused", async ({ page }) => {
    await page.goto("/known");
    await page.getByLabel("Backup file").setInputFiles({
      name: "notes.json",
      mimeType: "application/json",
      buffer: Buffer.from("not a backup"),
    });
    await expect(page.getByRole("alert")).toHaveText(
      "That file is not an HSK Chart backup.",
    );
    await shot(page, "known-words-bad-backup");
  });
});

// ---------------------------------------------------------------------------
// Compare page (/compare)
// ---------------------------------------------------------------------------

test.describe("Compare page", () => {
  const [left, right] = ["first", "second"] as const;
  const select = (page: Page, which: typeof left | typeof right) =>
    page.getByRole("combobox").nth(which === left ? 0 : 1);

  test("starts by comparing HSK 3.0 with itself", async ({ page }) => {
    await page.goto("/compare");
    await expect(select(page, left)).toHaveValue("new_hsk");
    await expect(select(page, right)).toHaveValue("new_hsk");
    // Some Level 1 words are listed twice; every distinct one sits in Level 1
    // on both sides, so their number is the first cell on the diagonal.
    const level1 = new Set(
      hskWords.filter((w) => w.level === 1).map((w) => w.chinese),
    );
    await expect(
      page.getByRole("cell", { name: String(level1.size), exact: true }),
    ).toBeVisible();
    await shot(page, "compare");
  });

  test("compares HSK 3.0 levels with word-frequency ranks", async ({
    page,
  }) => {
    await page.goto("/compare");
    await select(page, right).selectOption("subtlex");
    await expect(
      page.getByRole("columnheader", { name: "100000", exact: true }),
    ).toBeVisible();
    await shot(page, "compare-subtlex");
  });

  test("the swap button exchanges the two sides", async ({ page }) => {
    await page.goto("/compare");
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
