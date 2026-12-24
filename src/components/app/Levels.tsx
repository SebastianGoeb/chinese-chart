import { useParams } from "@solidjs/router";
import { For, Loading, Show, createMemo, onCleanup, onSettled } from "solid-js";
import { getWordsTsv, groupWordsByLevel } from "../../services/hsk";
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

  return (
    <>
      <div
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
        </Loading>
      </div>

      <LevelsSubnav />

      {/* overlay */}
      <Show when={openWord() !== undefined}>
        <div
          onClick={() => setOpenWord(undefined)}
          class="fixed top-0 right-0 bottom-0 left-0 z-10 cursor-pointer bg-stone-500 opacity-50"
        ></div>
      </Show>
    </>
  );
}

export default Levels;
