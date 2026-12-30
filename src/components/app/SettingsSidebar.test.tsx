import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { Revision } from "../../services/hsk";
import { revision, zoom } from "../../state/config";
import { resetState } from "../../test/reset-state";
import SettingsSidebar from "./SettingsSidebar";

beforeEach(resetState);

function renderOpen() {
  let dialog!: HTMLDialogElement;
  render(() => <SettingsSidebar ref={(element) => (dialog = element)} />);
  dialog.showModal();
  return dialog;
}

const click = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

describe("SettingsSidebar", () => {
  it("is a dialog named Settings", () => {
    const dialog = renderOpen();
    expect(screen.getByRole("dialog", { name: "Settings" })).toBe(dialog);
  });

  it("the close button closes it", async () => {
    const dialog = renderOpen();
    await click("Close settings");
    expect(dialog.open).toBe(false);
  });

  it("a click on the page next to it closes it, one inside does not", async () => {
    const dialog = renderOpen();
    await userEvent.click(screen.getByRole("heading", { name: "Settings" }));
    expect(dialog.open).toBe(true);
    // The browser reports clicks on the backdrop as clicks on the dialog.
    await userEvent.click(dialog);
    expect(dialog.open).toBe(false);
  });

  it("switches between the old and the new HSK list, and stays open", async () => {
    const dialog = renderOpen();
    await click("HSK 2.0");
    expect(revision()).toBe(Revision.OLD);
    await click("HSK 3.0");
    expect(revision()).toBe(Revision.NEW);
    expect(dialog.open).toBe(true);
  });

  it("has the zoom, and stays open", async () => {
    const dialog = renderOpen();
    await click("25%");
    expect(zoom()).toBe(25);
    expect(dialog.open).toBe(true);
  });

  it("links to the known words page, and closes on the way there", async () => {
    const dialog = renderOpen();
    const link = screen.getByRole("link", { name: /Known words/ });
    expect(link).toHaveAttribute("href", "/known");
    link.addEventListener("click", (e) => e.preventDefault()); // jsdom can't
    await userEvent.click(link);
    expect(dialog.open).toBe(false);
  });
});
