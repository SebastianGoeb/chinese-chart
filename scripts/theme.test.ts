// @vitest-environment node

// Guards the colour theme in src/index.css: text stays readable, known words
// stand out, and the files that can't use CSS variables repeat the same colours.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) =>
  readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

const colors = Object.fromEntries(
  [...read("src/index.css").matchAll(/--color-([\w-]+): (#[0-9a-f]{6});/g)].map(
    ([, name, hex]) => [name, hex],
  ),
);

/** Relative luminance, as defined by WCAG. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, from 1 (same) to 21 (black on white). */
function contrast(a: string, b: string) {
  const [dark, light] = [luminance(colors[a]), luminance(colors[b])].sort(
    (x, y) => x - y,
  );
  return (light + 0.05) / (dark + 0.05);
}

describe("theme", () => {
  // 4.5 is the WCAG minimum for text, 7 the stricter one: words can be tiny.
  it.each([
    ["ink", "paper", 7],
    ["ink", "surface", 7],
    ["ink", "bar", 7],
    ["ink", "known-100", 7],
    ["ink", "known-50", 7],
    ["ink", "known-25", 7],
    ["ink-muted", "surface", 4.5],
    ["surface", "accent", 4.5],
    ["accent", "paper", 4.5],
    // Not text: outlines, and the squares at 5% zoom.
    ["line-strong", "surface", 3],
    ["known", "line", 3],
  ])("%s on %s has a contrast of at least %d", (a, b, minimum) => {
    expect(contrast(a, b)).toBeGreaterThanOrEqual(minimum);
  });

  it.each([
    ["public/icon.svg", "accent"],
    ["pwa-assets.config.ts", "accent"],
    ["index.html", "bar"],
    ["vite.config.ts", "bar"],
    ["vite.config.ts", "paper"],
  ])("%s uses the theme's %s colour", (file, name) => {
    expect(read(file)).toContain(`"${colors[name]}"`);
  });
});
