import "@testing-library/jest-dom/vitest";

// jsdom does not implement scrolling; the router calls it on navigation.
if (typeof window !== "undefined") {
  window.scrollTo = () => {};
}
