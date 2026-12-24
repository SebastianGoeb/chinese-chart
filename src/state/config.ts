import { createSignal } from "solid-js";
import { Revision } from "../services/hsk";

export const [revision, setRevision] = createSignal<Revision>(Revision.NEW);

/**
 * How big the words on the Levels page are, in percent. At 5% they are plain
 * squares: too small to read or tap, but every level fits on the screen.
 */
export type Zoom = 5 | 25 | 50 | 100;

export const [zoom, setZoom] = createSignal<Zoom>(100);

// Tailwind's md and lg, where the page's margins change too.
const tablet = window.matchMedia("(width >= 48rem)");
const computer = window.matchMedia("(width >= 64rem)");
const columnsAtFullSize = () => (computer.matches ? 8 : tablet.matches ? 6 : 4);

const [baseColumns, setBaseColumns] = createSignal(columnsAtFullSize());
for (const query of [tablet, computer]) {
  query.addEventListener("change", () => setBaseColumns(columnsAtFullSize()));
}

/** How many words are next to each other: half the zoom fits twice as many. */
export const columns = () => (baseColumns() * 100) / zoom();
