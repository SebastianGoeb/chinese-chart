import { createProjection, createSignal, flush } from "solid-js";
import {
  KnownWords,
  parseKnownWords,
  serializeKnownWords,
} from "../services/known-words";

const storageKey = "chinese-chart:known-words";

function load(): KnownWords | undefined {
  try {
    const text = localStorage.getItem(storageKey);
    return text === null ? undefined : parseKnownWords(text);
  } catch {
    // Storage can be blocked (some private modes); the app still works,
    // it just doesn't remember.
    return undefined;
  }
}

/**
 * The words the user knows, kept in the browser. Undefined until the user has
 * said what they know, which is what sends them to the setup page.
 */
export const [knownWords, setKnownWordsSignal] = createSignal<
  KnownWords | undefined
>(load());

/** The words `knownByKey` currently holds. */
let projected: KnownWords = new Set();

/**
 * The same words, one key each. The Levels page shows 11,000 tiles: a tile that
 * reads its own key here re-runs only when that word changes, while reading
 * `knownWords` would re-run every tile on every change.
 */
const knownByKey = createProjection<Record<string, boolean>>((draft) => {
  const words = knownWords() ?? new Set<string>();
  // Compare plain sets and touch the draft only for the words that changed:
  // going through thousands of keys on the draft itself is slow.
  for (const key of projected) {
    if (!words.has(key)) {
      delete draft[key];
    }
  }
  for (const key of words) {
    if (!projected.has(key)) {
      draft[key] = true;
    }
  }
  projected = words;
}, {});

export const isWordKnown = (key: string) => knownByKey[key] ?? false;

export function setKnownWords(words: KnownWords) {
  setKnownWordsSignal(words);
  // Signal writes are batched; apply it now so the next read sees it.
  flush();
  try {
    localStorage.setItem(storageKey, serializeKnownWords(words));
  } catch {
    // See load().
  }
  // Ask the browser not to evict what the user has typed in by hand.
  void navigator.storage?.persist?.();
}

export function setWordKnown(word: string, known: boolean) {
  const words = new Set(knownWords());
  if (known) {
    words.add(word);
  } else {
    words.delete(word);
  }
  setKnownWords(words);
}
