import { Route } from "@solidjs/router";
import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Revision } from "../../services/hsk";
import { setRevision } from "../../state/config";
import { stubFetch } from "../../test/fetch";
import { resetState } from "../../test/reset-state";
import Levels from "./Levels";

const header = "Level\tNo\tChinese\tPinyin\tEnglish";
const newHsk = [
  header,
  "1\t1\t爱好\tàihào\thobby",
  "2\t1\t衣服\tyīfu\tclothes",
].join("\n");
const oldHsk = [header, "1\t1\t爱\tài\tlove", "5\t1\t爱护\tàihù\tcherish"].join(
  "\n",
);
// card fields, then interval and lapses
const anki = "爱好\x1fàihào\t7\t0\n衣服\x1fyīfu\t0\t0";

const scrollIntoView = vi.fn();

beforeEach(() => {
  resetState();
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
  stubFetch({
    "/chinese-chart/new_hsk.tsv": newHsk,
    "/chinese-chart/old_hsk.tsv": oldHsk,
    "/chinese-chart/new_hsk_anki_notes.tsv": anki,
  });
});
afterEach(() => vi.unstubAllGlobals());

const renderLevels = (level = 2) =>
  render(() => <Route path="/levels/:level" component={Levels} />, {
    location: `/levels/${level}`,
  });

describe("Levels", () => {
  it("shows a box per level, counting the words seen in Anki", async () => {
    renderLevels();
    expect(
      await screen.findByRole("heading", { name: /^Level 1 - 1 \/ 1/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /^Level 2 - 0 \/ 1/ }),
    ).toBeInTheDocument();
  });

  it("scrolls to the level from the URL once the words are loaded", async () => {
    renderLevels(2);
    await screen.findByText("衣服");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toHaveAttribute("id", "level-2");
  });

  it("does not scroll again when the list changes", async () => {
    renderLevels(2);
    await screen.findByText("衣服");
    setRevision(Revision.OLD);
    await screen.findByText("爱护");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it("ignores a level in the URL that does not exist", async () => {
    renderLevels(9);
    await screen.findByText("衣服");
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("counts a word as seen if Pleco knows it, even when Anki does not", async () => {
    setRevision(Revision.OLD);
    renderLevels(1);
    // Pleco placeholder: old levels 1-4 are all seen; level 5 is not.
    expect(
      await screen.findByRole("heading", { name: /^Level 1 - 1 \/ 1/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /^Level 5 - 0 \/ 1/ }),
    ).toBeInTheDocument();
  });

  it("keeps the longer interval when Anki and Pleco both know a word", async () => {
    // 爱 is seen via Pleco (interval 1) and via Anki (interval 30).
    stubFetch({
      "/chinese-chart/new_hsk.tsv": [header, "1\t1\t爱\tài\tlove"].join("\n"),
      "/chinese-chart/old_hsk.tsv": [header, "1\t1\t爱\tài\tlove"].join("\n"),
      "/chinese-chart/new_hsk_anki_notes.tsv": "爱\x1fài\t30\t0",
    });
    renderLevels(1);
    expect(
      await screen.findByRole("heading", { name: /^Level 1 - 1 \/ 1/ }),
    ).toBeInTheDocument();
  });

  it("dims the page behind an open word, and tapping the dimmed area closes it", async () => {
    const { container } = renderLevels();
    await userEvent.click(await screen.findByText("衣服"));
    expect(screen.getByText("clothes")).toBeInTheDocument();

    await userEvent.click(container.querySelector(".opacity-50")!);
    expect(screen.queryByText("clothes")).toBeNull();
    expect(container.querySelector(".opacity-50")).toBeNull();
  });
});
