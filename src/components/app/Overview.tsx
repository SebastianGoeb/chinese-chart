import { partition } from "lodash";
import { For, createMemo } from "solid-js";
import { HskWord } from "../../services/hsk";
import { isWordKnown, knownWords } from "../../state/known";

/**
 * A level from far away: a small square per word. The known ones come first,
 * so the filled part of the box is the part of the level you know.
 */
function Overview(props: { words: HskWord[] }) {
  const split = createMemo(() =>
    partition(props.words, (word) => knownWords()?.has(word.key)),
  );

  return (
    <div
      role="img"
      aria-label={`${split()[0].length} of ${props.words.length} words known`}
      class="grid grid-cols-[repeat(auto-fill,4px)] justify-center p-0.5 md:grid-cols-[repeat(auto-fill,6px)] lg:grid-cols-[repeat(auto-fill,5px)]"
    >
      <For each={split().flat()}>
        {(word) => (
          <div
            class={[
              "mr-px mb-px h-[3px] md:h-[5px] lg:h-1",
              isWordKnown(word.key) ? "bg-emerald-600" : "bg-slate-300",
            ]}
          ></div>
        )}
      </For>
    </div>
  );
}

export default Overview;
