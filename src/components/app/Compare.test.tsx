import { render, screen, waitFor, within } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "../../test/fetch";
import Compare from "./Compare";

const header = "Level\tNo\tChinese\tSense\tPinyin\tEnglish";

beforeEach(() => {
  stubFetch({
    "/chinese-chart/new_hsk.tsv": [
      header,
      "1\t1\t的\t\tde\tof",
      "1\t2\t我\t\twǒ\tI",
      "2\t1\t爱\t\tài\tlove",
    ].join("\n"),
    // frequency rank: 的 #1, 我 #2, 你 #3
    "/chinese-chart/word-frequencies/subtlex.tsv": "的\t9\n我\t8\n你\t7",
    "/chinese-chart/word-frequencies/活着.tsv": "爱\t5",
  });
});
afterEach(() => vi.unstubAllGlobals());

/** The body of the table as rows of text, e.g. [["1", "2", "0"], ...]. */
const table = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) =>
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    );
const headers = () =>
  within(screen.getAllByRole("row")[0])
    .getAllByRole("columnheader")
    .map((cell) => cell.textContent);
const selects = () => screen.getAllByRole("combobox");

describe("Compare", () => {
  it("starts by comparing New HSK with itself", async () => {
    render(() => <Compare />);
    expect(selects().map((s) => (s as HTMLSelectElement).value)).toEqual([
      "new_hsk",
      "new_hsk",
    ]);
    await waitFor(() => expect(headers()).toEqual(["", "1", "2", "n/a"]));
    // rows: HSK 1, HSK 2, n/a; the diagonal holds each level's word count
    expect(table()).toEqual([
      ["2", "0", "0"],
      ["0", "1", "0"],
      ["0", "0", ""],
    ]);
  });

  it("compares New HSK levels with word-frequency ranks", async () => {
    render(() => <Compare />);
    await userEvent.selectOptions(selects()[1], "subtlex");
    await waitFor(() =>
      expect(headers()).toEqual([
        "",
        "300",
        "1000",
        "3000",
        "10000",
        "30000",
        "100000",
        "n/a",
      ]),
    );
    // Level 1 (的, 我) is in the top 300; Level 2 (爱) is not in Subtlex.
    expect(table()[0]).toEqual(["2", "0", "0", "0", "0", "0", "0"]);
    expect(table()[1]).toEqual(["0", "0", "0", "0", "0", "0", "1"]);
  });

  it("the left selector picks the left dataset", async () => {
    render(() => <Compare />);
    await userEvent.selectOptions(selects()[0], "活着");
    await waitFor(() => expect(headers()).toEqual(["", "1", "2", "n/a"]));
    // rows are the 活着 buckets: 爱 is in the top 300 and also in HSK 2
    expect(table()[0]).toEqual(["0", "1", "0"]);
  });

  it("shows a chosen dataset right away, and swapping before it has loaded still swaps", async () => {
    // Subtlex stays loading until we say so.
    let finishSubtlex = () => {};
    const subtlexLoaded = new Promise<void>((resolve) => {
      finishSubtlex = resolve;
    });
    const fetchFast = fetch;
    vi.stubGlobal("fetch", async (url: string) => {
      if (url.endsWith("subtlex.tsv")) {
        await subtlexLoaded;
      }
      return fetchFast(url);
    });

    render(() => <Compare />);
    await waitFor(() => expect(headers()).toEqual(["", "1", "2", "n/a"]));

    await userEvent.selectOptions(selects()[1], "subtlex");
    expect(selects()[1]).toHaveValue("subtlex");

    await userEvent.click(
      screen.getByRole("button", { name: "Swap datasets" }),
    );
    expect(selects()[0]).toHaveValue("subtlex");
    expect(selects()[1]).toHaveValue("new_hsk");

    finishSubtlex();
    await waitFor(() => expect(table()[0]).toEqual(["2", "0", "1"]));
    expect(selects()[0]).toHaveValue("subtlex");
    expect(selects()[1]).toHaveValue("new_hsk");
  });

  it("the swap button exchanges the two sides", async () => {
    render(() => <Compare />);
    await userEvent.selectOptions(selects()[1], "subtlex");
    await userEvent.click(
      screen.getByRole("button", { name: "Swap datasets" }),
    );
    expect(selects().map((s) => (s as HTMLSelectElement).value)).toEqual([
      "subtlex",
      "new_hsk",
    ]);
    await waitFor(() => expect(headers()).toEqual(["", "1", "2", "n/a"]));
    // rows are now the Subtlex buckets: 的 and 我 are in HSK 1, 你 is in no level
    expect(table()[0]).toEqual(["2", "0", "1"]);
  });
});
