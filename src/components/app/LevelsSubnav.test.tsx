import { render } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { Revision } from "../../services/hsk";
import { revision, zoom } from "../../state/config";
import { marking, openWord, setOpenWord } from "../../state/levels";
import { query } from "../../state/search";
import { resetState } from "../../test/reset-state";
import LevelsSubnav from "./LevelsSubnav";

beforeEach(resetState);

const heading = (name: string) => ({ level: 2, name });

describe("LevelsSubnav", () => {
  it("starts with both panels closed", () => {
    const { queryByRole } = render(() => <LevelsSubnav />);
    expect(queryByRole("heading", heading("Filter"))).toBeNull();
    expect(queryByRole("heading", heading("Settings"))).toBeNull();
  });

  it("the filter button opens and closes the filter panel", async () => {
    const { getByRole, queryByRole } = render(() => <LevelsSubnav />);
    await userEvent.click(getByRole("button", { name: "Filter" }));
    expect(getByRole("heading", heading("Filter"))).toBeInTheDocument();
    await userEvent.click(getByRole("button", { name: "Filter" }));
    expect(queryByRole("heading", heading("Filter"))).toBeNull();
  });

  it("the settings button opens and closes the settings panel", async () => {
    const { getByRole, queryByRole } = render(() => <LevelsSubnav />);
    await userEvent.click(getByRole("button", { name: "Settings" }));
    expect(getByRole("heading", heading("Settings"))).toBeInTheDocument();
    await userEvent.click(getByRole("button", { name: "Settings" }));
    expect(queryByRole("heading", heading("Settings"))).toBeNull();
  });

  it("opening one panel replaces the other", async () => {
    const { getByRole, queryByRole } = render(() => <LevelsSubnav />);
    await userEvent.click(getByRole("button", { name: "Filter" }));
    await userEvent.click(getByRole("button", { name: "Settings" }));
    expect(queryByRole("heading", heading("Filter"))).toBeNull();
    expect(getByRole("heading", heading("Settings"))).toBeInTheDocument();
  });

  it("typing in the filter sets the search query", async () => {
    const { getByRole } = render(() => <LevelsSubnav />);
    await userEvent.click(getByRole("button", { name: "Filter" }));
    await userEvent.type(getByRole("textbox"), "hobby");
    expect(query()).toBe("hobby");
  });

  it("the settings switch between the old and the new HSK list", async () => {
    const { getByRole } = render(() => <LevelsSubnav />);
    await userEvent.click(getByRole("button", { name: "Settings" }));
    await userEvent.click(getByRole("button", { name: "HSK 2.0" }));
    expect(revision()).toBe(Revision.OLD);
    await userEvent.click(getByRole("button", { name: "HSK 3.0" }));
    expect(revision()).toBe(Revision.NEW);
  });

  it("the settings have the zoom", async () => {
    const { getByRole } = render(() => <LevelsSubnav />);
    await userEvent.click(getByRole("button", { name: "Settings" }));
    await userEvent.click(getByRole("button", { name: "25%" }));
    expect(zoom()).toBe(25);
  });

  it("the mark words button turns marking on and off, with a hint while it is on", async () => {
    const { getByRole, getByText, queryByText } = render(() => (
      <LevelsSubnav />
    ));
    const button = getByRole("button", { name: "Mark words" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(queryByText(/Tap words to mark/)).toBeNull();

    await userEvent.click(button);
    expect(marking()).toBe(true);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(getByText(/Tap words to mark/)).toBeInTheDocument();

    await userEvent.click(button);
    expect(marking()).toBe(false);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(queryByText(/Tap words to mark/)).toBeNull();
  });

  it("words can't be marked at 5%, where they are too small to tap", async () => {
    const { getByRole } = render(() => <LevelsSubnav />);
    const mark = getByRole("button", { name: "Mark words" });
    expect(mark).toBeEnabled();
    await userEvent.click(getByRole("button", { name: "Settings" }));
    await userEvent.click(getByRole("button", { name: "5%" }));
    expect(mark).toBeDisabled();
  });

  it("the mark words button closes an open word", async () => {
    setOpenWord({ level: 1, no: 1 });
    const { getByRole } = render(() => <LevelsSubnav />);
    await userEvent.click(getByRole("button", { name: "Mark words" }));
    expect(openWord()).toBeUndefined();
  });

  it("the settings link to the known words page", async () => {
    const { getByRole } = render(() => <LevelsSubnav />);
    await userEvent.click(getByRole("button", { name: "Settings" }));
    expect(getByRole("link", { name: /Known words/ })).toHaveAttribute(
      "href",
      "/known",
    );
  });
});
