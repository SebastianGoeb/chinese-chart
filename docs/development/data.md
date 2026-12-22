# Data

For people working on the app. The [handbook](../README.md) itself is written for its users.

The app has no backend. It reads plain tab-separated files that are served
next to it from the `public/` folder. A service worker updates the app
automatically when a new version is deployed.

## Installable and offline

The app is a PWA, configured in `vite.config.ts`:

- The icons (192, 512, maskable, Apple touch, favicon) are generated at build
  time from `public/icon.svg` (see `pwa-assets.config.ts`); don't commit PNGs.
- The service worker saves the app shell and the HSK lists on install. The
  Subtlex list and the font subsets are large, so they are saved on first use
  (the `on-demand` cache). A new data file in `public/` is saved on install
  only if `globPatterns` lists it.
- `scripts/pwa.test.ts` builds the app and checks the manifest, icons and what
  is saved; it backs [Install the app](../install.md).

## Files

| File                           | Used by         | Content                                                      |
| ------------------------------ | --------------- | ------------------------------------------------------------ |
| `new_hsk.tsv`                  | Levels, Compare | New HSK list: `Level`, `No`, `Chinese`, `Pinyin`, `English`. |
| `old_hsk.tsv`                  | Levels          | Old HSK list, same columns.                                  |
| `word-frequencies/subtlex.tsv` | Compare         | Subtlex word frequencies, most frequent first.               |
| `word-frequencies/活着.tsv`    | Compare         | Word frequencies of the text 活着, most frequent first.      |

## Known words

The words the user knows live in the browser's `localStorage`, under
`chinese-chart:known-words` (`src/state/known.ts`). The value is the same JSON
the Export button writes (`src/services/known-words.ts`):

```json
{ "format": "chinese-chart-known-words", "version": 1, "words": ["爱", "衣服"] }
```

Words are the Chinese strings, so one entry covers a word in the old and the new
list and in every level it appears in. A missing or unreadable value means the
user hasn't set up yet, which sends them to the Known words page first.
