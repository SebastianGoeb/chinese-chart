import { afterEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "../test/fetch";
import { Revision } from "./hsk";
import { getFakeWordIntervals } from "./pleco";

afterEach(() => vi.unstubAllGlobals());

describe("getFakeWordIntervals", () => {
  it("marks every word of old HSK levels 1-4 as seen with interval 1", async () => {
    stubFetch({
      "/chinese-chart/old_hsk.tsv": [
        "Level\tNo\tChinese\tPinyin\tEnglish",
        "1\t1\t爱\tài\tlove",
        "4\t1\t安排\tānpái\tarrange",
        "5\t1\t爱护\tàihù\tcherish",
      ].join("\n"),
    });
    expect(await getFakeWordIntervals(Revision.OLD)).toEqual(
      new Map([
        ["爱", 1],
        ["安排", 1],
      ]),
    );
  });
});
