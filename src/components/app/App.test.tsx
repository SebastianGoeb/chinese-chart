import { screen } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import { renderAt } from "../../test/router";
import App from "./App";

it("shows the top bar above the current page", async () => {
  renderAt("/chinese-chart/words", [
    {
      path: "/chinese-chart",
      component: App,
      children: [{ path: "/words", component: () => <p>page content</p> }],
    },
  ]);
  expect(await screen.findByRole("link", { name: "HSK" })).toBeInTheDocument();
  expect(screen.getByText("page content")).toBeInTheDocument();
});
