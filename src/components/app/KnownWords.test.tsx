import { fireEvent, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Revision } from "../../services/hsk";
import { revision, setRevision } from "../../state/config";
import {
  knownWords,
  setKnownWords,
  setKnownWordsSignal,
} from "../../state/known";
import { stubFetch } from "../../test/fetch";
import { resetState } from "../../test/reset-state";
import { renderAt } from "../../test/router";
import KnownWords from "./KnownWords";

const header = "Level\tNo\tChinese\tSense\tPinyin\tEnglish";
const newHsk = `${header}
1\t1\t爱\t\tài\tlove
2\t1\t衣服\t\tyīfu\tclothes
3\t1\t安排\t\tānpái\tarrange
7\t1\t哎呀\t\tāiyā\toh`;
const oldHsk = `${header}
1\t1\t旧\t\tjiù\told
2\t1\t二\t\ter\ttwo`;

const backup = (words: string[]) =>
  JSON.stringify({
    format: "chinese-chart-known-words",
    version: 1,
    words,
  });

beforeEach(() => {
  resetState();
  stubFetch({
    "/chinese-chart/new_hsk.tsv": newHsk,
    "/chinese-chart/old_hsk.tsv": oldHsk,
  });
});
afterEach(() => vi.unstubAllGlobals());

const renderPage = () =>
  renderAt("/known", [
    { path: "/known", component: KnownWords },
    { path: "/chinese-chart/levels/1", component: () => <p>levels page</p> },
  ]);

const levelSelect = () =>
  screen.getByRole("combobox", { name: /every word up to/ });
const listSelect = () => screen.getByRole("combobox", { name: /Start from/ });
const chooseLevel = (name: string) =>
  userEvent.selectOptions(levelSelect(), name);
const chooseList = (name: string) =>
  userEvent.selectOptions(listSelect(), name);

describe("Known words page, first visit", () => {
  beforeEach(() => setKnownWordsSignal(undefined));

  it("welcomes you and does not offer merging", () => {
    renderPage();
    expect(screen.getByText(/Welcome!/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Merge" })).toBeNull();
  });

  it("marks every word up to the chosen level as known and opens the levels", async () => {
    renderPage();
    await chooseLevel("Level 2");
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(await screen.findByText("levels page")).toBeInTheDocument();
    expect(knownWords()).toEqual(new Set(["爱", "衣服"]));
  });

  it("offers levels 7 to 9 as one choice, which marks every word", async () => {
    renderPage();
    await chooseLevel("Level 7–9");
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    await screen.findByText("levels page");
    expect(knownWords()).toEqual(new Set(["爱", "衣服", "安排", "哎呀"]));
  });

  it("starting with no level known is a valid answer", async () => {
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(await screen.findByText("levels page")).toBeInTheDocument();
    expect(knownWords()).toEqual(new Set());
  });

  it("starts on the HSK list chosen in the settings", async () => {
    setRevision(Revision.OLD);
    renderPage();
    expect(listSelect()).toHaveDisplayValue("HSK 2.0");
    await chooseLevel("Level 1");
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    await screen.findByText("levels page");
    expect(knownWords()).toEqual(new Set(["旧"]));
    setRevision(Revision.NEW);
  });

  it("lets you choose the list the level is in, without changing the settings", async () => {
    renderPage();
    expect(listSelect()).toHaveDisplayValue("HSK 3.0");
    await chooseList("HSK 2.0");
    await chooseLevel("Level 2");
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    await screen.findByText("levels page");
    expect(knownWords()).toEqual(new Set(["旧", "二"]));
    expect(revision()).toBe(Revision.NEW);
  });

  it("offers levels 7 to 9 only in HSK 3.0", async () => {
    renderPage();
    const option = () => screen.queryByRole("option", { name: "Level 7–9" });
    expect(option()).toBeInTheDocument();

    await chooseLevel("Level 7–9");
    await chooseList("HSK 2.0");
    expect(option()).toBeNull();
    // The level is still a level of the list: 7–9 becomes the last one, 6.
    expect(levelSelect()).toHaveValue("6");

    await chooseList("HSK 3.0");
    expect(option()).toBeInTheDocument();
  });

  it("keeps a level that both lists have when the list changes", async () => {
    renderPage();
    await chooseLevel("Level 2");
    await chooseList("HSK 2.0");
    expect(levelSelect()).toHaveValue("2");
  });
});

describe("Known words page, with words already known", () => {
  beforeEach(() => setKnownWords(new Set(["安排", "手"])));

  it("shows how many words you know", () => {
    renderPage();
    expect(screen.getByText(/You know/)).toHaveTextContent("You know 2 words.");
  });

  it("merges the level into the words you know", async () => {
    renderPage();
    await chooseLevel("Level 1");
    await userEvent.click(screen.getByRole("button", { name: "Merge" }));
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    await screen.findByText("levels page");
    expect(knownWords()).toEqual(new Set(["安排", "手", "爱"]));
  });

  it("replaces the words you know with the level", async () => {
    renderPage();
    await chooseLevel("Level 1");
    await userEvent.click(screen.getByRole("button", { name: "Replace" }));
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    await screen.findByText("levels page");
    expect(knownWords()).toEqual(new Set(["爱"]));
  });

  it("merges by default", async () => {
    renderPage();
    await chooseLevel("Level 1");
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));

    await screen.findByText("levels page");
    expect(knownWords()).toEqual(new Set(["安排", "手", "爱"]));
  });
});

describe("Known words page, backup", () => {
  it("exports the words you know as a file", async () => {
    setKnownWords(new Set(["衣服", "爱"]));
    let blob!: Blob;
    URL.createObjectURL = vi.fn((b: Blob) => {
      blob = b;
      return "blob:backup";
    });
    URL.revokeObjectURL = vi.fn();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function (this: HTMLAnchorElement) {
        expect(this.download).toBe("hsk-chart-known-words.json");
        expect(this.href).toBe("blob:backup");
      });
    renderPage();

    await userEvent.click(screen.getByRole("button", { name: "Export" }));

    expect(click).toHaveBeenCalledTimes(1);
    expect(await blob.text()).toBe(backup(["爱", "衣服"]));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:backup");
    click.mockRestore();
  });

  it("exports an empty file before the first setup", async () => {
    setKnownWordsSignal(undefined);
    let blob!: Blob;
    URL.createObjectURL = vi.fn((b: Blob) => {
      blob = b;
      return "blob:backup";
    });
    URL.revokeObjectURL = vi.fn();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    renderPage();

    await userEvent.click(screen.getByRole("button", { name: "Export" }));

    expect(await blob.text()).toBe(backup([]));
    click.mockRestore();
  });

  const upload = (text: string) =>
    userEvent.upload(
      screen.getByLabelText("Backup file"),
      new File([text], "backup.json", { type: "application/json" }),
    );

  it("the Import button opens the file picker", async () => {
    renderPage();
    const click = vi.spyOn(screen.getByLabelText("Backup file"), "click");
    await userEvent.click(screen.getByRole("button", { name: "Import" }));
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("imports a backup, merging it into the words you know", async () => {
    setKnownWords(new Set(["手"]));
    renderPage();
    await upload(backup(["爱"]));

    expect(await screen.findByText("levels page")).toBeInTheDocument();
    expect(knownWords()).toEqual(new Set(["手", "爱"]));
  });

  it("imports a backup, replacing the words you know", async () => {
    setKnownWords(new Set(["手"]));
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: "Replace" }));
    await upload(backup(["爱"]));

    expect(await screen.findByText("levels page")).toBeInTheDocument();
    expect(knownWords()).toEqual(new Set(["爱"]));
  });

  it("imports a backup on the first visit", async () => {
    setKnownWordsSignal(undefined);
    renderPage();
    await upload(backup(["爱"]));

    expect(await screen.findByText("levels page")).toBeInTheDocument();
    expect(knownWords()).toEqual(new Set(["爱"]));
  });

  it("rejects a file that is not a backup and keeps your words", async () => {
    setKnownWords(new Set(["手"]));
    renderPage();
    await upload("not a backup");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "That file is not an HSK Chart backup.",
    );
    expect(knownWords()).toEqual(new Set(["手"]));
  });

  it("does nothing when the file picker is closed without a file", async () => {
    setKnownWords(new Set(["手"]));
    renderPage();
    fireEvent.change(screen.getByLabelText("Backup file"));

    expect(screen.queryByText("levels page")).toBeNull();
    expect(knownWords()).toEqual(new Set(["手"]));
  });

  it("takes the error away after a good file", async () => {
    renderPage();
    await upload("not a backup");
    await screen.findByRole("alert");

    await upload(backup(["爱"]));
    await screen.findByText("levels page");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
