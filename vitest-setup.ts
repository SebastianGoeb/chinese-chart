import "@testing-library/jest-dom/vitest";
import { matchMedia } from "./src/test/layout";

// jsdom does not implement scrolling, media queries, font loading or
// modal dialogs.
if (typeof window !== "undefined") {
  // the router calls it on navigation
  window.scrollTo = () => {};
  window.matchMedia = matchMedia;
  Object.defineProperty(document, "fonts", {
    value: { ready: Promise.resolve(), load: () => Promise.resolve([]) },
  });
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
}
