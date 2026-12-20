import { createRouter, memoryHistory } from "@solidjs/router";
import type { RouteDefinition } from "@solidjs/router";
import { render } from "@solidjs/testing-library";

/** Renders the routes in an in-memory router that starts at `location`. */
export function renderAt(location: string, routes: RouteDefinition[]) {
  const Router = createRouter({ routes, history: memoryHistory(location) });
  return render(() => <Router />);
}
