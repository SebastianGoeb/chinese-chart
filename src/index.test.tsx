import { screen } from "@solidjs/testing-library";
import { expect, it, vi } from "vitest";
import { stubFetch } from "./test/fetch";

const header = "Level\tNo\tChinese\tPinyin\tEnglish";

it("redirects the app's root URL to the HSK page", async () => {
  stubFetch({
    "/chinese-chart/new_hsk.tsv": header,
    "/chinese-chart/old_hsk.tsv": header,
    "/chinese-chart/new_hsk_anki_notes.tsv": "",
  });
  document.body.innerHTML = '<div id="root"></div>';
  window.history.pushState({}, "", "/chinese-chart");

  await import("./index");

  expect(
    await screen.findByRole("heading", { name: "New HSK" }),
  ).toBeInTheDocument();
  expect(window.location.pathname).toBe("/chinese-chart/words");
  vi.unstubAllGlobals();
});
