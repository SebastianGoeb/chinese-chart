import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { zoom } from "../../state/config";
import { marking, openWord, setMarking, setOpenWord } from "../../state/levels";
import { resetState } from "../../test/reset-state";
import Zoomer from "./Zoomer";

beforeEach(resetState);
afterEach(() => {
  vi.restoreAllMocks();
  document.querySelectorAll("[id^='level-']").forEach((e) => e.remove());
});

const press = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

/** A level box that is a quarter as tall when zoomed out from 100% to 25%. */
function addLevel(id: string, top: number, height: number, topAfter: number) {
  const box = document.createElement("div");
  box.id = id;
  box.getBoundingClientRect = () =>
    zoom() === 100
      ? new DOMRect(0, top, 100, height)
      : new DOMRect(0, topAfter, 100, height / 4);
  document.body.append(box);
}

describe("Zoomer", () => {
  it("starts at 100%, and each button sets its zoom", async () => {
    render(() => <Zoomer />);
    expect(zoom()).toBe(100);
    await press("25%");
    expect(zoom()).toBe(25);
    await press("5%");
    expect(zoom()).toBe(5);
    await press("50%");
    expect(zoom()).toBe(50);
    await press("100%");
    expect(zoom()).toBe(100);
  });

  it("stops marking and closes the open word at 5% only", async () => {
    setMarking(true);
    setOpenWord({ level: 1, no: 1 });
    render(() => <Zoomer />);
    await press("25%");
    expect(marking()).toBe(true);
    expect(openWord()).toEqual({ level: 1, no: 1 });
    await press("5%");
    expect(marking()).toBe(false);
    expect(openWord()).toBeUndefined();
  });

  it("keeps the same part of the same level on top", async () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockReturnValue();
    addLevel("level-1", -5000, 4000, -5000);
    // Scrolled halfway through level 2.
    addLevel("level-2", -1000, 2000, -4000);
    render(() => <Zoomer />);
    await press("25%");
    // Level 2 is now 500 tall, so halfway is a top of -250, up from -4000.
    expect(scrollBy.mock.calls).toEqual([[0, -3750]]);
  });

  it("does not scroll while the top of the page is in view", async () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockReturnValue();
    addLevel("level-1", 60, 4000, 60);
    render(() => <Zoomer />);
    await press("25%");
    expect(scrollBy).not.toHaveBeenCalled();
  });
});
