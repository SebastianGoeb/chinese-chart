import { useParams } from "@solidjs/router";
import {
  For,
  Loading,
  Show,
  createEffect,
  createMemo,
  onCleanup,
  onSettled,
} from "solid-js";
import { HskWord, getWordsTsv, groupWordsByLevel } from "../../services/hsk";
import { revision, zoom } from "../../state/config";
import { marking, openWord, setMarking, setOpenWord } from "../../state/levels";
import Level from "./Level";
import LevelsSubnav from "./LevelsSubnav";

// Jumps to the level from the URL once, after the levels are first shown.
// It sits inside the Loading boundary, so it only settles with the levels.
function ScrollToLevel() {
  const params = useParams();
  onSettled(() => {
    document.querySelector(`#level-${params.level}`)?.scrollIntoView();
  });
  return null;
}

/**
 * The browser fetches the pieces of the font as their characters first show up.
 * Fetch those for all words up front, after the ones on the screen: pieces that
 * arrive while scrolling make it stutter, and offline they can't arrive at all.
 */
function LoadFont(props: { words: HskWord[] }) {
  createEffect(
    () => props.words,
    (words) => {
      void document.fonts.ready.then(() =>
        document.fonts.load(
          "1em 'LXGW WenKai'",
          words.map((word) => word.chinese).join(""),
        ),
      );
    },
  );
  return null;
}

function Levels() {
  // async memo: the page keeps showing the current list while a changed one loads
  const words = createMemo(() => getWordsTsv(revision()));
  const levels = createMemo(() => groupWordsByLevel(words()));

  // Coming back to the page later, a tap should look a word up again.
  onCleanup(() => setMarking(false));

  // Tapping fast must not select the text. This and touch-manipulation (no
  // double-tap zoom) sit on the container: switching a style on 11,000 tiles
  // takes long enough to notice.
  function preventSelection(e: MouseEvent) {
    if (marking() && e.detail > 1) {
      e.preventDefault();
    }
  }

  // Shows which tile is pressed. CSS has :active for this, but browsers don't
  // reliably apply it to touches. When a touch turns into scrolling, the browser
  // cancels the pointer.
  let pressed: Element | null = null;
  function press(e: PointerEvent) {
    release();
    pressed = (e.target as Element).closest("[data-tile]");
    pressed?.setAttribute("data-pressed", "");
  }
  function release() {
    pressed?.removeAttribute("data-pressed");
    pressed = null;
  }

  return (
    <>
      <div
        onPointerDown={press}
        onPointerUp={release}
        onPointerOut={release}
        onPointerCancel={release}
        onMouseDown={preventSelection}
        data-zoom={zoom()}
        class={[
          "mb-32 touch-manipulation px-4 md:px-16 lg:px-32 xl:px-64 2xl:px-64",
          // the levels' own margin is too small here to clear the top bar
          zoom() === 5 && "md:pt-3",
        ]}
      >
        <Loading>
          <For each={levels()}>
            {(level) => (
              // scroll-mt: keep the level box below the fixed top bar when jumping here
              <div id={`level-${level.level}`} class="scroll-mt-14">
                <Level level={level}></Level>
              </div>
            )}
          </For>
          <ScrollToLevel />
          <LoadFont words={words()} />
        </Loading>
      </div>

      <LevelsSubnav />

      {/* overlay */}
      <Show when={openWord() !== undefined}>
        <div
          onClick={() => setOpenWord(undefined)}
          class="fixed top-0 right-0 bottom-0 left-0 z-10 cursor-pointer bg-ink opacity-50"
        ></div>
      </Show>
    </>
  );
}

export default Levels;
