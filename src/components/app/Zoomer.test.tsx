import { render } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { zoom } from "../../state/config";
import { resetState } from "../../test/reset-state";
import Zoomer from "./Zoomer";

beforeEach(resetState);

describe("Zoomer", () => {
  it("renders the buttons", () => {
    const { getByText } = render(() => <Zoomer />);
    expect(getByText("50%")).toBeInTheDocument();
    expect(getByText("100%")).toBeInTheDocument();
    expect(getByText("200%")).toBeInTheDocument();
  });

  it("a preset button sets the zoom", async () => {
    const { getByRole } = render(() => <Zoomer />);
    await userEvent.click(getByRole("button", { name: "200%" }));
    expect(zoom()).toBe(200);
  });

  it("the number box sets an exact zoom", async () => {
    const { getByRole } = render(() => <Zoomer />);
    const box = getByRole("spinbutton");
    await userEvent.clear(box);
    await userEvent.type(box, "75");
    await userEvent.tab();
    expect(zoom()).toBe(75);
  });
});
