import { screen } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import { renderAt } from "../../test/router";
import Words from "./Words";

it("shows a tile for each of the six levels, linking to its words", async () => {
  renderAt("/words", [{ path: "/words", component: Words }]);
  expect(
    await screen.findByRole("heading", { name: "New HSK" }),
  ).toBeInTheDocument();
  const links = screen.getAllByRole("link");
  expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual(
    [1, 2, 3, 4, 5, 6].map((n) => [String(n), `/chinese-chart/levels/${n}`]),
  );
});
