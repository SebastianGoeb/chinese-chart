import { sortBy } from "lodash";
import murmur from "murmurhash3js";
import { For, createMemo } from "solid-js";
import { fuzzyContainsWithScoring as fuzzyContainsScored } from "../../services/fuzzy";
import { HskLevel, levelName } from "../../services/hsk";
import { knownWords } from "../../state/known";
import { query } from "../../state/search";
import Word from "./Word";

function removeAccents(str: string) {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function Level(props: { level: HskLevel }) {
  const numWordsKnown = createMemo(
    () =>
      props.level.words.filter((word) => knownWords()?.has(word.chinese))
        .length,
  );
  const totalWords = createMemo(() => props.level.words.length);
  const wordsShuffled = createMemo(() =>
    sortBy(props.level.words, (w) => murmur.x64.hash128(w.chinese)),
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
  return (
    <div class="relative mt-4 mb-8 border border-stone-500">
      <h2 class="sticky top-11 z-10 border-b border-stone-500 bg-white p-4 font-nunito text-2xl font-light">
        Level {levelName(props.level.level)} - {numWordsKnown()} /{" "}
        {totalWords()} -{((numWordsKnown() / totalWords()) * 100).toFixed(0)}%
      </h2>

      <div class="grid grid-cols-4 p-2 md:grid-cols-6 lg:grid-cols-8">
        <For each={wordsFiltered()}>{(word) => <Word word={word}></Word>}</For>
      </div>
    </div>
  );
}

export default Level;
