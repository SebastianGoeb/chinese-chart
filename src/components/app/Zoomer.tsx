import { flush } from "solid-js";
import { Zoom, setZoom, zoom } from "../../state/config";
import { setMarking, setOpenWord } from "../../state/levels";
import Multibutton, { MultibuttonOption } from "../library/Multibutton";

const options: MultibuttonOption<Zoom>[] = [
  { displayName: "5%", value: 5 },
  { displayName: "25%", value: 25 },
  { displayName: "50%", value: 50 },
  { displayName: "100%", value: 100 },
];

/**
 * Zooming changes the page's height many times over, which would leave you in
 * another level. Scroll so that the same part of the same level stays on top.
 */
function zoomInPlace(value: Zoom) {
  const level = [...document.querySelectorAll("[id^='level-']")].find(
    (element) => element.getBoundingClientRect().bottom > 0,
  );
  const before = level?.getBoundingClientRect();
  setZoom(value);
  if (value === 5) {
    // The squares can't be tapped, so there is nothing to mark or to look up.
    setMarking(false);
    setOpenWord(undefined);
  }
  // Signal writes are batched; apply it now so the new height can be measured.
  flush();
  if (level && before && before.top < 0) {
    const after = level.getBoundingClientRect();
    const top = before.top * (after.height / before.height);
    window.scrollBy(0, after.top - top);
  }
}

function Zoomer() {
  return (
    <Multibutton
      options={options}
      value={zoom()}
      onChange={zoomInPlace}
    ></Multibutton>
  );
}

export default Zoomer;
