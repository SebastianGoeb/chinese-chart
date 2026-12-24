import { render } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import Multibutton from "./Multibutton";

const options = [
  { displayName: "Low", value: 1 },
  { displayName: "High", value: 2 },
];

it("highlights the selected option only", () => {
  const { getByRole } = render(() => (
    <Multibutton options={options} value={2} onChange={() => {}} />
  ));
  expect(getByRole("button", { name: "High" })).toHaveClass("bg-accent");
  expect(getByRole("button", { name: "Low" })).toHaveClass("bg-surface");
});

it("reports the value of the clicked option", async () => {
  const onChange = vi.fn();
  const { getByRole } = render(() => (
    <Multibutton options={options} value={1} onChange={onChange} />
  ));
  await userEvent.click(getByRole("button", { name: "High" }));
  expect(onChange).toHaveBeenCalledWith(2);
});
