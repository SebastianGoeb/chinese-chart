import { useParams } from "@solidjs/router";
import { For, Loading, Show, createMemo, onSettled } from "solid-js";
import { getWordIntervals } from "../../services/anki";
import { getWordsTsv, groupWordsByLevel } from "../../services/hsk";
import { getFakeWordIntervals } from "../../services/pleco";
import { revision } from "../../state/config";
import { openWord, setOpenWord } from "../../state/levels";
import Level from "./Level";
import LevelsSubnav from "./LevelsSubnav";

function mergeLevels(intervalMaps: Map<string, number>[]): Map<string, number> {
  const result = new Map<string, number>();
  intervalMaps.forEach((map) => {
    map.forEach((level, chinese) => {
      const current = result.get(chinese);
      if (current === undefined) {
        result.set(chinese, level);
      } else {
        result.set(chinese, Math.max(current, level));
      }
    });
  });
  return result;
}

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
  // async memos: the page keeps showing the current list while a changed one loads
  const words = createMemo(() => getWordsTsv(revision()));
  const ankiIntervals = createMemo(() => getWordIntervals(revision()));
  const plecoIntervals = createMemo(() => getFakeWordIntervals(revision()));
  const intervals = createMemo(() =>
    mergeLevels([ankiIntervals(), plecoIntervals()]),
  );

  const levels = createMemo(() => groupWordsByLevel(words()));

  return (
    <>
      <div class="mb-32 px-4 md:px-16 lg:px-32 xl:px-64 2xl:px-64">
        <Loading>
          <For each={levels()}>
            {(level) => (
              // scroll-mt: keep the level box below the fixed top bar when jumping here
              <div id={`level-${level.level}`} class="scroll-mt-14">
                <Level level={level} intervals={intervals()}></Level>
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
          class="fixed bottom-0 left-0 right-0 top-0 z-10 cursor-pointer bg-stone-500 opacity-50"
        ></div>
      </Show>
    </>
  );
}

export default Levels;
