import { screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { renderAt as renderRoutesAt } from "../../test/router";
import Topnav from "./Topnav";

const renderAt = async (location: string) => {
  renderRoutesAt(location, [{ path: "*", component: Topnav }]);
  await screen.findByRole("link", { name: "HSK" });
};

const active = (name: string) =>
  screen.getByRole("link", { name }).classList.contains("border-b-rose-500");

describe("Topnav", () => {
  it("links to the three screens", async () => {
    await renderAt("/words");
    expect(screen.getByRole("link", { name: "HSK" })).toHaveAttribute(
      "href",
      "/words",
    );
    expect(screen.getByRole("link", { name: "Levels" })).toHaveAttribute(
      "href",
      "/levels/1",
    );
    expect(screen.getByRole("link", { name: "Compare" })).toHaveAttribute(
      "href",
      "/compare",
    );
  });

  it.each([
    ["/words", "HSK"],
    ["/levels/1", "Levels"],
    ["/levels/4", "Levels"],
    ["/compare", "Compare"],
  ])("at %s only %s is underlined", async (location, current) => {
    await renderAt(location);
    const underlined = ["HSK", "Levels", "Compare"].filter(active);
    expect(underlined).toEqual([current]);
  });
});
