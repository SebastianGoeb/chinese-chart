import { createSignal } from "solid-js";
import { Revision } from "../services/hsk";

export const [revision, setRevision] = createSignal<Revision>(Revision.NEW);

/**
 * How big the words on the Levels page are, in percent. At 5% they are plain
 * squares: too small to read or tap, but every level fits on the screen.
 */
export type Zoom = 5 | 25 | 50 | 100;

export const [zoom, setZoom] = createSignal<Zoom>(100);
