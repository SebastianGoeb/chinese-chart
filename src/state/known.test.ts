import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const key = "chinese-chart:known-words";
const file = (words: string[]) =>
  `{"format":"chinese-chart-known-words","version":1,"words":${JSON.stringify(words)}}`;

/** The state module reads the browser's storage once, when it is first loaded. */
async function loadState() {
  vi.resetModules();
  return import("./known");
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("known words state", () => {
  it("starts undefined on the first visit", async () => {
    expect((await loadState()).knownWords()).toBeUndefined();
  });

  it("starts with the saved words on a later visit", async () => {
    localStorage.setItem(key, file(["爱"]));
    expect((await loadState()).knownWords()).toEqual(new Set(["爱"]));
  });

  it("starts undefined when the saved text is damaged", async () => {
    localStorage.setItem(key, "garbage");
    expect((await loadState()).knownWords()).toBeUndefined();
  });

  it("starts undefined when the browser blocks storage", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect((await loadState()).knownWords()).toBeUndefined();
  });

  it("saves the words and asks the browser to keep them", async () => {
    const persist = vi.fn(async () => true);
    vi.stubGlobal("navigator", { storage: { persist } });
    const { setKnownWords, knownWords } = await loadState();

    setKnownWords(new Set(["爱"]));

    expect(knownWords()).toEqual(new Set(["爱"]));
    expect(localStorage.getItem(key)).toBe(file(["爱"]));
    expect(persist).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it("still works in a browser that can't keep them", async () => {
    vi.stubGlobal("navigator", {});
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { setKnownWords, knownWords } = await loadState();

    setKnownWords(new Set(["爱"]));

    expect(knownWords()).toEqual(new Set(["爱"]));
    vi.unstubAllGlobals();
  });

  it("adds and removes single words", async () => {
    const { setWordKnown, knownWords } = await loadState();

    setWordKnown("爱", true);
    setWordKnown("衣服", true);
    expect(knownWords()).toEqual(new Set(["爱", "衣服"]));

    setWordKnown("爱", false);
    expect(knownWords()).toEqual(new Set(["衣服"]));
    expect(localStorage.getItem(key)).toBe(file(["衣服"]));
  });
});
