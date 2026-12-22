// @vitest-environment node

// Guards what docs/development/deployment.md says about vercel.json. Vercel
// serves files that exist first, so the rewrite only catches app addresses.

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));

it("opens the app on every address, so links into the app work", () => {
  expect(vercel.rewrites).toEqual([
    { source: "/(.*)", destination: "/index.html" },
  ]);
});
