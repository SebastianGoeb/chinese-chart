import { Route } from "@solidjs/router";
import { render, screen } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import App from "./App";

it("shows the top bar above the current page", async () => {
  render(
    () => (
      <Route path="/chinese-chart" component={App}>
        <Route path="/words" component={() => <p>page content</p>} />
      </Route>
    ),
    { location: "/chinese-chart/words" },
  );
  expect(await screen.findByRole("link", { name: "HSK" })).toBeInTheDocument();
  expect(screen.getByText("page content")).toBeInTheDocument();
});
