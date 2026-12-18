import { Revision } from "../services/hsk";
import { setRevision, setZoom } from "../state/config";
import { setOpenWord } from "../state/levels";
import { setQuery } from "../state/search";

/** The app state lives in module-level signals; put them back to the defaults. */
export function resetState() {
  setRevision(Revision.NEW);
  setZoom(100);
  setOpenWord(undefined);
  setQuery("");
}
