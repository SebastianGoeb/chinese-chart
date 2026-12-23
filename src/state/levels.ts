import { createProjection, createSignal } from "solid-js";

export const [openWord, setOpenWord] = createSignal<
  { level: number; no: number } | undefined
>(undefined);

/** The open word as a key, so opening a word re-runs two tiles and not all. */
const openByKey = createProjection<Record<string, boolean>>((draft) => {
  const open = openWord();
  for (const key of Object.keys(draft)) {
    delete draft[key];
  }
  if (open) {
    draft[`${open.level}-${open.no}`] = true;
  }
}, {});

export const isWordOpen = (level: number, no: number) =>
  openByKey[`${level}-${no}`] ?? false;

/** While marking, tapping a word toggles whether it is known. */
export const [marking, setMarking] = createSignal(false, {
  // The Levels page switches it off while it is being removed.
  ownedWrite: true,
});
