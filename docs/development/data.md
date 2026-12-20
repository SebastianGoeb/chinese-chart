# Data

For people working on the app. The [handbook](../README.md) itself is written for its users.

The app has no backend. It reads plain tab-separated files that are served
next to it from the `public/` folder. A service worker updates the app
automatically when a new version is deployed.

## Installable and offline

The app is a PWA, configured in `vite.config.ts`:

- The icons (192, 512, maskable, Apple touch, favicon) are generated at build
  time from `public/icon.svg` (see `pwa-assets.config.ts`); don't commit PNGs.
- The service worker saves the app shell and the HSK/Anki files on install. The
  Subtlex list and the font subsets are large, so they are saved on first use
  (the `on-demand` cache). A new data file in `public/` is saved on install
  only if `globPatterns` lists it.
- `scripts/pwa.test.ts` builds the app and checks the manifest, icons and what
  is saved; it backs [Install the app](../install.md).

| File                           | Used by         | Content                                                      |
| ------------------------------ | --------------- | ------------------------------------------------------------ |
| `new_hsk.tsv`                  | Levels, Compare | New HSK list: `Level`, `No`, `Chinese`, `Pinyin`, `English`. |
| `old_hsk.tsv`                  | Levels          | Old HSK list, same columns.                                  |
| `new_hsk_anki_notes.tsv`       | Levels          | Your Anki study data for the new list (see below).           |
| `word-frequencies/subtlex.tsv` | Compare         | Subtlex word frequencies, most frequent first.               |
| `word-frequencies/活着.tsv`    | Compare         | Word frequencies of the text 活着, most frequent first.      |

## Which words count as seen

A word is shown as **seen** (dark tile, counted in the level heading) when it
has a positive study interval in either of two sources:

1. **Anki.** `new_hsk_anki_notes.tsv` has one line per Anki card of your "New
   HSK" deck: the note's fields (the Chinese word comes first), the card's
   interval in days, and its lapses. Suspended cards are left out.
2. **Pleco (placeholder).** Until a real Pleco import exists, every word in
   levels 1–4 of the _old_ HSK list counts as seen.

If both sources know a word, the larger interval wins. This is why the Old list
looks 100% done up to level 4: that progress comes mostly from the
placeholder.

### Refreshing your Anki data

On a Mac with Anki installed and `sqlite3` available:

```bash
./scripts/extract_anki_collection.sh
```

This reads your Anki collection read-only (`scripts/hsk_notes.sql` selects the
cards) and overwrites `public/new_hsk_anki_notes.tsv`. Commit the result to
publish it.
