// @vitest-environment node

// Guards what the handbook promises in docs/install.md: the built app can be
// installed (manifest, icons) and works offline (what the service worker saves).
// It builds the real app, so it also catches a config that stops producing them.

import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "vite";

interface Icon {
  src: string;
  sizes: string;
  purpose?: string;
}

const base = "/chinese-chart/";
let out: string;
let manifest: Record<string, unknown> & { icons: Icon[] };
let html: string;
let serviceWorker: string;

beforeAll(async () => {
  out = mkdtempSync(join(tmpdir(), "chinese-chart-build-"));
  await build({ logLevel: "silent", build: { outDir: out } });
  manifest = JSON.parse(
    readFileSync(join(out, "manifest.webmanifest"), "utf8"),
  );
  html = readFileSync(join(out, "index.html"), "utf8");
  serviceWorker = readFileSync(join(out, "sw.js"), "utf8");
}, 120_000);

afterAll(() => rmSync(out, { recursive: true, force: true }));

describe("installable app", () => {
  it("has a proper name and identity", () => {
    expect(manifest).toMatchObject({
      name: "HSK Chart 中文",
      short_name: "HSK Chart",
      id: base,
      start_url: base,
      scope: base,
      display: "standalone",
    });
  });

  it("has the icon sizes browsers ask for, including a maskable one", () => {
    const icons = manifest.icons.map(
      ({ sizes, purpose = "any" }) => `${sizes} ${purpose}`,
    );
    expect(icons).toEqual(
      expect.arrayContaining([
        "192x192 any",
        "512x512 any",
        "512x512 maskable",
      ]),
    );
  });

  it.each(["pwa-192x192.png", "pwa-512x512.png", "maskable-icon-512x512.png"])(
    "ships the icon %s",
    (file) => {
      expect(manifest.icons.map(({ src }) => src)).toContain(file);
      expect(existsSync(join(out, file))).toBe(true);
    },
  );

  it("links the manifest, the colour, the favicon and the iOS icon", () => {
    expect(html).toContain(
      `<link rel="manifest" href="${base}manifest.webmanifest">`,
    );
    expect(html).toContain('<meta name="theme-color" content="#f7fee7"');
    expect(html).toContain(`<link rel="icon" href="${base}icon.svg"`);
    expect(html).toContain(
      `<link rel="apple-touch-icon" href="${base}apple-touch-icon-180x180.png">`,
    );
    expect(existsSync(join(out, "apple-touch-icon-180x180.png"))).toBe(true);
  });
});

describe("works offline", () => {
  // The worker is minified in a real build and pretty-printed in the test
  // environment, so match the entry either way.
  const precached = (file: string) =>
    new RegExp(`"?url"?:\\s*"${file}"`).test(serviceWorker);

  it.each([
    "index.html",
    "new_hsk.tsv",
    "old_hsk.tsv",
    "new_hsk_anki_notes.tsv",
  ])("saves %s when the app is installed", (file) => {
    expect(precached(file)).toBe(true);
  });

  it("saves the big Subtlex list and the fonts on first use, not on install", () => {
    expect(serviceWorker).not.toMatch(
      /"?url"?:\s*"(word-frequencies\/|assets\/[^"]*\.woff2)/,
    );
    expect(serviceWorker).toContain("on-demand");
  });
});
