import { screen } from "@solidjs/testing-library";
import { beforeEach, describe, expect, it } from "vitest";
import { setKnownWordsSignal } from "../../state/known";
import { resetState } from "../../test/reset-state";
import { renderAt } from "../../test/router";
import App from "./App";

beforeEach(resetState);

const routes = [
  {
    path: "/chinese-chart",
    component: App,
    children: [
      { path: "/words", component: () => <p>page content</p> },
      { path: "/known", component: () => <p>setup page</p> },
    ],
  },
];

describe("App", () => {
  it("shows the top bar above the current page", async () => {
    renderAt("/chinese-chart/words", routes);
    expect(
      await screen.findByRole("link", { name: "HSK" }),
    ).toBeInTheDocument();
    expect(screen.getByText("page content")).toBeInTheDocument();
  });

  it("sends a first-time visitor to the known words page", async () => {
    setKnownWordsSignal(undefined);
    renderAt("/chinese-chart/words", routes);
    expect(await screen.findByText("setup page")).toBeInTheDocument();
    expect(screen.queryByText("page content")).toBeNull();
  });

  it("leaves a first-time visitor on the known words page", async () => {
    setKnownWordsSignal(undefined);
    renderAt("/chinese-chart/known", routes);
    expect(await screen.findByText("setup page")).toBeInTheDocument();
  });
});
