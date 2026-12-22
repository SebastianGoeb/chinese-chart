import { screen } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import { renderAt } from "../../test/router";
import Words from "./Words";

it("shows a tile for each level, the last one for levels 7 to 9, linking to its words", async () => {
  renderAt("/words", [{ path: "/words", component: Words }]);
  expect(
    await screen.findByRole("heading", { name: "HSK 3.0" }),
  ).toBeInTheDocument();
  const links = screen.getAllByRole("link");
  expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
    ["1", "/levels/1"],
    ["2", "/levels/2"],
    ["3", "/levels/3"],
    ["4", "/levels/4"],
    ["5", "/levels/5"],
    ["6", "/levels/6"],
    ["7–9", "/levels/7"],
  ]);
});
