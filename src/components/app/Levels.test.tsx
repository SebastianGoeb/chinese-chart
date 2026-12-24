import { fireEvent, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Revision } from "../../services/hsk";
import { setRevision, setZoom } from "../../state/config";
import { setKnownWords } from "../../state/known";
import { marking } from "../../state/levels";
import { stubFetch } from "../../test/fetch";
import { resetState } from "../../test/reset-state";
import { renderAt } from "../../test/router";
import Levels from "./Levels";

const header = "Level\tNo\tChinese\tSense\tPinyin\tEnglish";
const newHsk = [
  header,
  "1\t1\t爱好\t\tàihào\thobby",
  "2\t1\t衣服\t\tyīfu\tclothes",
].join("\n");
const oldHsk = [
  header,
  "1\t1\t爱\t\tài\tlove",
  "5\t1\t爱护\t\tàihù\tcherish",
].join("\n");

const scrollIntoView = vi.fn();

beforeEach(() => {
  resetState();
  scrollIntoView.mockClear();
  setKnownWords(new Set(["爱好"]));
  Element.prototype.scrollIntoView = scrollIntoView;
  stubFetch({
    "/new_hsk.tsv": newHsk,
    "/old_hsk.tsv": oldHsk,
  });
});
afterEach(() => vi.unstubAllGlobals());

const renderLevels = (level = 2) =>
  renderAt(`/levels/${level}`, [{ path: "/levels/:level", component: Levels }]);

describe("Levels", () => {
  it("shows a box per level, counting the words you know", async () => {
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

  it("loads the font for every word, so none is missing offline", async () => {
    const load = vi.spyOn(document.fonts, "load");
    renderLevels();
    await screen.findByText("衣服");
    expect(load).toHaveBeenCalledExactlyOnceWith(
      "1em 'LXGW WenKai'",
      "爱好衣服",
    );
  });

  it("sizes the tiles by the zoom", async () => {
    renderLevels();
    const tile = await screen.findByText("衣服");
    setZoom(25);
    flush();
    expect(tile.closest("[data-zoom]")).toHaveAttribute("data-zoom", "25");
  });

  it("shows a picture of each level instead of its words at 5%", async () => {
    renderLevels();
    await screen.findByText("衣服");
    setZoom(5);
    flush();
    expect(screen.queryByText("衣服")).toBeNull();
    expect(
      screen.getAllByRole("img").map((e) => e.getAttribute("aria-label")),
    ).toEqual(["1 of 1 words known", "0 of 1 words known"]);
  });

  it.each([
    ["you let go", "pointerUp"],
    ["you move off it", "pointerOut"],
    ["it turns into scrolling", "pointerCancel"],
  ] as const)("shows a tile as pressed until %s", async (_name, end) => {
    renderLevels();
    const tile = await screen.findByText("衣服");
    fireEvent.pointerDown(tile);
    expect(tile).toHaveAttribute("data-pressed");
    fireEvent[end](tile);
    expect(tile).not.toHaveAttribute("data-pressed");
  });

  it("shows nothing as pressed when you touch next to the tiles", async () => {
    const { container } = renderLevels();
    await screen.findByText("衣服");
    fireEvent.pointerDown(screen.getAllByRole("heading")[0]);
    expect(container.querySelector("[data-pressed]")).toBeNull();
  });

  it("stops marking when you leave the page", async () => {
    const { unmount } = renderLevels();
    await screen.findByText("衣服");
    await userEvent.click(screen.getByRole("button", { name: "Mark words" }));
    expect(marking()).toBe(true);
    unmount();
    flush();
    expect(marking()).toBe(false);
  });

  it("double-clicking a word selects its text, except while marking", async () => {
    renderLevels();
    const tile = await screen.findByText("衣服");
    // fireEvent returns false when the default (selecting) was prevented.
    const secondPress = () => fireEvent.mouseDown(tile, { detail: 2 });

    expect(secondPress()).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Mark words" }));
    expect(secondPress()).toBe(false);
    expect(fireEvent.mouseDown(tile, { detail: 1 })).toBe(true);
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
