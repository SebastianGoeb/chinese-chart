// Regenerates public/new_hsk.tsv and public/old_hsk.tsv. See
// docs/development/data.md for where the sources come from.
//
//   node scripts/build-hsk-data.ts <syllabus 词汇.csv> <complete.json>

import { readFileSync, writeFileSync } from "node:fs";
import {
  parseDictionary,
  parseOldList,
  parseSyllabus,
  toTsv,
} from "./hsk-data.ts";

const [syllabusPath, dictionaryPath] = process.argv.slice(2);
if (!syllabusPath || !dictionaryPath) {
  console.error("usage: build-hsk-data.ts <词汇.csv> <complete.json>");
  process.exit(1);
}

const dictionary = parseDictionary(readFileSync(dictionaryPath, "utf8"));
writeFileSync(
  "public/new_hsk.tsv",
  toTsv(parseSyllabus(readFileSync(syllabusPath, "utf8")), dictionary),
);
writeFileSync(
  "public/old_hsk.tsv",
  toTsv(parseOldList(readFileSync("public/old_hsk.tsv", "utf8")), dictionary),
);
