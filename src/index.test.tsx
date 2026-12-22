import { screen } from "@solidjs/testing-library";
import { expect, it, vi } from "vitest";
import { stubFetch } from "./test/fetch";

const header = "Level\tNo\tChinese\tSense\tPinyin\tEnglish";

it("redirects the app's root URL to the HSK page", async () => {
  stubFetch({
    "/chinese-chart/new_hsk.tsv": header,
    "/chinese-chart/old_hsk.tsv": header,
  });
  // A returning visitor: the first visit would go to the setup page.
  localStorage.setItem(
    "chinese-chart:known-words",
    '{"format":"chinese-chart-known-words","version":1,"words":[]}',
  );
  document.body.innerHTML = '<div id="root"></div>';
  window.history.pushState({}, "", "/chinese-chart");

  await import("./index");

  expect(
    await screen.findByRole("heading", { name: "HSK 3.0" }),
  ).toBeInTheDocument();
  expect(window.location.pathname).toBe("/chinese-chart/words");
  vi.unstubAllGlobals();
});
