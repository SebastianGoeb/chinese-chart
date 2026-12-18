import { createRouter, defineRoutes, useNavigate } from "@solidjs/router";
import App from "./components/app/App";
import Compare from "./components/app/Compare";
import Levels from "./components/app/Levels";
import Words from "./components/app/Words";

function RedirectToWords() {
  useNavigate()("/chinese-chart/words", { replace: true });
  return null;
}

export const routes = defineRoutes([
  {
    path: "/chinese-chart",
    component: App,
    children: [
      { path: "/", component: RedirectToWords },
      { path: "/words", component: Words },
      { path: "/levels/:level", component: Levels },
      { path: "/compare", component: Compare },
    ],
  },
]);

export const Router = createRouter({ routes });
