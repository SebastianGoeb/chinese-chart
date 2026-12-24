import { sortBy } from "lodash";
import murmur from "murmurhash3js";
import { For, Show, createMemo } from "solid-js";
import { fuzzyContainsWithScoring as fuzzyContainsScored } from "../../services/fuzzy";
import { HskLevel, levelName } from "../../services/hsk";
import { Zoom, zoom } from "../../state/config";
import { knownWords } from "../../state/known";
import { query } from "../../state/search";
import Overview from "./Overview";
import Word from "./Word";

function removeAccents(str: string) {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Half the zoom fits twice as many words next to each other.
const columns: Record<Exclude<Zoom, 5>, string> = {
  100: "grid-cols-4 md:grid-cols-6 lg:grid-cols-8",
  50: "grid-cols-8 md:grid-cols-12 lg:grid-cols-16",
  25: "grid-cols-16 md:grid-cols-24 lg:grid-cols-32",
};

function Level(props: { level: HskLevel }) {
  const numWordsKnown = createMemo(
    () =>
      props.level.words.filter((word) => knownWords()?.has(word.key)).length,
  );
  const totalWords = createMemo(() => props.level.words.length);
  const wordsShuffled = createMemo(() =>
    sortBy(props.level.words, (w) => murmur.x64.hash128(w.key)),
  );
  const wordsFiltered = () => {
    const queryNormalized = removeAccents(query().trim()).toLowerCase();
    if (queryNormalized === "") {
      return wordsShuffled();
    }

    return wordsShuffled().filter(
      (word) =>
        fuzzyContainsScored(word.chinese.toLowerCase(), queryNormalized) >
          0.5 ||
        fuzzyContainsScored(word.english.toLowerCase(), queryNormalized) >
          0.5 ||
        fuzzyContainsScored(
          removeAccents(word.pinyin.toLowerCase()),
          queryNormalized,
        ) > 0.5,
    );
  };
  const columnsAtZoom = () => {
    const percent = zoom();
    return percent === 5 ? undefined : columns[percent];
  };

  return (
    <div
      class={[
        "relative border border-line-strong",
        columnsAtZoom() ? "mt-4 mb-8" : "my-1",
      ]}
    >
      <h2
        class={[
          "sticky top-11 z-10 border-b border-line-strong bg-surface font-nunito font-light",
          columnsAtZoom() ? "p-4 text-2xl" : "px-1 text-sm",
        ]}
      >
        Level {levelName(props.level.level)} - {numWordsKnown()} /{" "}
        {totalWords()} -{((numWordsKnown() / totalWords()) * 100).toFixed(0)}%
      </h2>

      <Show
        when={columnsAtZoom()}
        fallback={<Overview words={wordsFiltered()} />}
      >
        <div class={["grid p-2", columnsAtZoom()]}>
          <For each={wordsFiltered()}>
            {(word) => <Word word={word}></Word>}
          </For>
        </div>
      </Show>
    </div>
  );
}

export default Level;
