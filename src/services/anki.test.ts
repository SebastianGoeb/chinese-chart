import { afterEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "../test/fetch";
import { getWordIntervals } from "./anki";
import { Revision } from "./hsk";

afterEach(() => vi.unstubAllGlobals());

describe("getWordIntervals", () => {
  it("maps the first note field of each card to its interval", async () => {
    stubFetch({
      "/chinese-chart/new_hsk_anki_notes.tsv":
        "爱\x1fai4\x1flove\t30\t2\n好\x1fhao3\x1fgood\t0\t0",
    });
    expect(await getWordIntervals(Revision.NEW)).toEqual(
      new Map([
        ["爱", 30],
        ["好", 0],
      ]),
    );
  });
});
