import { screen } from "@solidjs/testing-library";
import { expect, it, vi } from "vitest";
import { stubFetch } from "./test/fetch";

const header = "Level\tNo\tChinese\tSense\tPinyin\tEnglish";

it("redirects the app's root URL to the HSK page", async () => {
  stubFetch({
    "/new_hsk.tsv": header,
    "/old_hsk.tsv": header,
  });
  // A returning visitor: the first visit would go to the setup page.
  localStorage.setItem(
    "chinese-chart:known-words",
    '{"format":"chinese-chart-known-words","version":1,"words":[]}',
  );
  document.body.innerHTML = '<div id="root"></div>';
  window.history.pushState({}, "", "/");

  await import("./index");

  expect(
    await screen.findByRole("heading", { name: "HSK 3.0" }),
  ).toBeInTheDocument();
  expect(window.location.pathname).toBe("/words");
  vi.unstubAllGlobals();
});
