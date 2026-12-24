import { createSignal } from "solid-js";
import { Revision } from "../services/hsk";

export const [revision, setRevision] = createSignal<Revision>(Revision.NEW);

/** How big the words on the Levels page are, in percent. */
export type Zoom = 25 | 50 | 100;

export const [zoom, setZoom] = createSignal<Zoom>(100);
