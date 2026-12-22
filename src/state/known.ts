import { createSignal, flush } from "solid-js";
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
