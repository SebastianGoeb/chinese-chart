// @vitest-environment node

// Guards the handbook itself (the screenshots' content is guarded by the
// Playwright tests in e2e/, see docs/development/maintaining.md):
//  - every relative link and image in the docs resolves to a real file,
//  - every screenshot is shown in the handbook for all three devices,
//  - no baseline is left behind that no page shows.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const screenshotsDir = join(root, "e2e", "__screenshots__");
const devices = ["desktop", "tablet", "mobile"];

const pages = [
  join(root, "README.md"),
  ...readdirSync(join(root, "docs"), { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".md"))
    .map((file) => join(root, "docs", file)),
];

/** Relative link targets (images and links) of a markdown page. */
function localTargets(page: string): string[] {
  // Examples inside code fences are not real links.
  const markdown = readFileSync(page, "utf8").replace(
    /^ *```[\s\S]*?^ *```/gm,
    "",
  );
  return [...markdown.matchAll(/!?\[[^\]]*\]\(([^)\s]+)\)/g)]
    .map((match) => match[1])
    .filter((target) => !/^([a-z]+:|#)/i.test(target))
    .map((target) => target.split("#")[0])
    .map((target) => resolve(dirname(page), target));
}

const shownScreenshots = new Set(
  pages.flatMap(localTargets).filter((t) => t.startsWith(screenshotsDir)),
);

describe("handbook", () => {
  it.each(pages.map((page) => [relative(root, page), page]))(
    "%s only links to files that exist",
    (_name, page) => {
      const missing = localTargets(page).filter(
        (target) => !existsSync(target),
      );
      expect(missing.map((target) => relative(root, target))).toEqual([]);
    },
  );

  const screenshotNames = readdirSync(join(screenshotsDir, "desktop"))
    .filter((file) => file.endsWith(".png"))
    .sort();

  it("has at least one screenshot", () => {
    expect(screenshotNames.length).toBeGreaterThan(0);
  });

  it.each(screenshotNames)("shows %s for every device", (name) => {
    const notShown = devices
      .map((device) => join(screenshotsDir, device, name))
      .filter((file) => !shownScreenshots.has(file));
    expect(notShown.map((file) => relative(root, file))).toEqual([]);
  });
});
