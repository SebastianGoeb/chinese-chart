import { sortBy } from "lodash";
import murmur from "murmurhash3js";
import { Show, createMemo } from "solid-js";
import { fuzzyContainsWithScoring as fuzzyContainsScored } from "../../services/fuzzy";
import { HskLevel, levelName } from "../../services/hsk";
import { zoom } from "../../state/config";
import { knownWords } from "../../state/known";
import { query } from "../../state/search";
import Overview from "./Overview";
import WordGrid from "./WordGrid";

function removeAccents(str: string) {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function Level(props: { level: HskLevel }) {
  const numWordsKnown = createMemo(
    () =>
      props.level.words.filter((word) => knownWords()?.has(word.key)).length,
  );
  const totalWords = createMemo(() => props.level.words.length);
  const wordsShuffled = createMemo(() =>
    sortBy(props.level.words, (w) => murmur.x64.hash128(w.key)),
  );
  const wordsFiltered = createMemo(() => {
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
  });
  const showWords = () => zoom() !== 5;

  return (
    <div
      class={[
        "relative border border-line-strong",
        showWords() ? "mt-4 mb-8" : "my-1",
      ]}
    >
      <h2
        class={[
          "sticky top-11 z-10 border-b border-line-strong bg-surface font-nunito font-light",
          showWords() ? "p-4 text-2xl" : "px-1 text-sm",
        ]}
      >
        Level {levelName(props.level.level)} - {numWordsKnown()} /{" "}
        {totalWords()} -{((numWordsKnown() / totalWords()) * 100).toFixed(0)}%
      </h2>

      <Show when={showWords()} fallback={<Overview words={wordsFiltered()} />}>
        <div class="p-2">
          <WordGrid words={wordsFiltered()} />
        </div>
      </Show>
    </div>
  );
}

export default Level;
