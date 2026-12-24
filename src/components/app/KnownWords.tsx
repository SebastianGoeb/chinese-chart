import { useNavigate } from "@solidjs/router";
import { For, Show, createSignal } from "solid-js";
import {
  Revision,
  advancedLevel,
  getWordsTsv,
  levelName,
  revisionNames,
} from "../../services/hsk";
import {
  Combine,
  combineKnownWords,
  parseKnownWords,
  serializeKnownWords,
  wordsUpToLevel,
} from "../../services/known-words";
import { revision } from "../../state/config";
import { knownWords, setKnownWords } from "../../state/known";
import Multibutton, { MultibuttonOption } from "../library/Multibutton";

const combineOptions: MultibuttonOption<Combine>[] = [
  { displayName: "Merge", value: Combine.MERGE },
  { displayName: "Replace", value: Combine.REPLACE },
];

/** The lists to start from, with the one most people want first. */
const lists = [Revision.NEW, Revision.OLD];

/** 0 is "none yet"; only HSK 3.0 has the advanced levels 7 to 9. */
const levelsOf = (list: Revision) =>
  list === Revision.NEW
    ? [0, 1, 2, 3, 4, 5, 6, advancedLevel]
    : [0, 1, 2, 3, 4, 5, 6];

function KnownWords() {
  const navigate = useNavigate();
  // Which list the level is in: HSK 2.0 and 3.0 levels are not the same words.
  // It starts as the list being read, and does not change that one.
  const [list, setList] = createSignal(revision());
  const [level, setLevel] = createSignal(0);
  const [combine, setCombine] = createSignal(Combine.MERGE);
  const [backupError, setBackupError] = createSignal(false);
  let fileInput: HTMLInputElement;

  // Nothing to merge with before the first setup, or with an empty list.
  const hasWords = () => (knownWords()?.size ?? 0) > 0;
  const how = () => (hasWords() ? combine() : Combine.REPLACE);

  function changeList(next: Revision) {
    setList(next);
    setLevel(Math.min(level(), Math.max(...levelsOf(next))));
  }

  async function applyLevel() {
    const words = await getWordsTsv(list());
    setKnownWords(
      combineKnownWords(
        knownWords() ?? new Set(),
        wordsUpToLevel(words, level()),
        how(),
      ),
    );
    navigate("/levels/1");
  }

  function exportWords() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      // Sorted, so two backups are easy to compare.
      new Blob(
        [serializeKnownWords(new Set([...(knownWords() ?? [])].sort()))],
        {
          type: "application/json",
        },
      ),
    );
    link.download = "hsk-chart-known-words.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function importWords(file: File) {
    const imported = parseKnownWords(await file.text());
    setBackupError(imported === undefined);
    if (imported !== undefined) {
      setKnownWords(
        combineKnownWords(knownWords() ?? new Set(), imported, how()),
      );
      navigate("/levels/1");
    }
  }

  return (
    <div class="m-4 flex flex-col gap-6 md:mx-16 lg:mx-32 xl:mx-64 2xl:mx-96">
      <h1 class="text-2xl">Known words</h1>

      <Show
        when={knownWords() !== undefined}
        fallback={
          <p>
            Welcome! Tell the chart which words you already know, and it keeps
            track of them on this device.
          </p>
        }
      >
        <p>
          You know <strong>{knownWords()!.size}</strong> words. Tap a word on
          the Levels tab to change it.
        </p>
      </Show>

      <section class="flex flex-col items-start gap-4">
        <h2 class="text-lg font-semibold">My level</h2>
        <label class="flex items-center gap-4">
          Start from
          <select
            value={list()}
            onChange={(e) => changeList(Number(e.target.value))}
          >
            <For each={lists}>
              {(l) => <option value={l}>{revisionNames[l]}</option>}
            </For>
          </select>
        </label>
        <label class="flex items-center gap-4">
          I know every word up to
          <select
            value={level()}
            onChange={(e) => setLevel(Number(e.target.value))}
          >
            <For each={levelsOf(list())}>
              {(l) => (
                <option value={l}>
                  {l === 0 ? "none yet" : `Level ${levelName(l)}`}
                </option>
              )}
            </For>
          </select>
        </label>

        <Show when={hasWords()}>
          <div class="flex items-center gap-4">
            Words I know now
            <Multibutton
              options={combineOptions}
              value={combine()}
              onChange={setCombine}
            />
          </div>
        </Show>

        <button
          class="rounded-sm bg-accent px-6 py-3 text-surface"
          onClick={applyLevel}
        >
          Apply
        </button>
      </section>

      <section class="flex flex-col items-start gap-4">
        <h2 class="text-lg font-semibold">Backup</h2>
        <p>
          Your words are only stored in this browser. Save them to a file to
          keep a copy, or to move them to another device.
        </p>
        <div class="flex gap-4">
          <button
            class="border border-line-strong bg-surface px-6 py-3"
            onClick={exportWords}
          >
            Export
          </button>
          <button
            class="border border-line-strong bg-surface px-6 py-3"
            onClick={() => fileInput.click()}
          >
            Import
          </button>
          <input
            ref={(element) => (fileInput = element)}
            type="file"
            accept=".json,application/json"
            class="hidden"
            aria-label="Backup file"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              if (file) {
                void importWords(file);
              }
              e.currentTarget.value = "";
            }}
          />
        </div>
        <Show when={backupError()}>
          <p role="alert" class="text-accent">
            That file is not an HSK Chart backup.
          </p>
        </Show>
      </section>
    </div>
  );
}

export default KnownWords;
