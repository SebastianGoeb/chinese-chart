// Regenerates public/new_hsk.tsv and public/old_hsk.tsv. See
// docs/development/data.md for where the sources come from.
//
//   node scripts/build-hsk-data.ts <syllabus 词汇.csv> <complete.json>

import { readFileSync, writeFileSync } from "node:fs";
import {
  alignSenses,
  assertUniqueKeys,
  assignSenses,
  parseDictionary,
  parseOldWords,
  parseSyllabus,
  toTsv,
} from "./hsk-data.ts";

const [syllabusPath, dictionaryPath] = process.argv.slice(2);
if (!syllabusPath || !dictionaryPath) {
  console.error("usage: build-hsk-data.ts <词汇.csv> <complete.json>");
  process.exit(1);
}

const dictionary = parseDictionary(readFileSync(dictionaryPath, "utf8"));
const newWords = assignSenses(
  parseSyllabus(readFileSync(syllabusPath, "utf8")),
);
const oldWords = alignSenses(
  parseOldWords(
    readFileSync(new URL("hsk-2.0-words.tsv", import.meta.url), "utf8"),
  ),
  newWords,
);
assertUniqueKeys(newWords);
assertUniqueKeys(oldWords);
writeFileSync("public/new_hsk.tsv", toTsv(newWords, dictionary));
writeFileSync("public/old_hsk.tsv", toTsv(oldWords, dictionary));
