import { createSignal } from "solid-js";

export const [openWord, setOpenWord] = createSignal<
  { level: number; no: number } | undefined
>(undefined);

/** While marking, tapping a word toggles whether it is known. */
export const [marking, setMarking] = createSignal(false, {
  // The Levels page switches it off while it is being removed.
  ownedWrite: true,
});
