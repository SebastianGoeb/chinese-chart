import { Revision } from "../services/hsk";
import { setRevision, setZoom } from "../state/config";
import { setKnownWordsSignal } from "../state/known";
import { setMarking, setOpenWord } from "../state/levels";
import { setQuery } from "../state/search";
import { installLayout } from "./layout";

/**
 * The app state lives in module-level signals; put them back to the defaults,
 * and the page to the top of a phone screen.
 */
export function resetState() {
  installLayout();
  setRevision(Revision.NEW);
  setZoom(100);
  setOpenWord(undefined);
  setMarking(false);
  setQuery("");
  setKnownWordsSignal(new Set<string>());
  localStorage.clear();
}
