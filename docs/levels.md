# Levels screen

`/levels/1` … `/levels/6`: every word of the HSK, level by level. This is where
you spend most of your time.

![Level 1 on the Levels screen, desktop](../e2e/__screenshots__/desktop/level-1.png)

| Tablet                                                                             | Mobile                                                                             |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| ![Level 1 on the Levels screen, tablet](../e2e/__screenshots__/tablet/level-1.png) | ![Level 1 on the Levels screen, mobile](../e2e/__screenshots__/mobile/level-1.png) |

## Reading a level

Each level is a box with a heading and a grid of words.

**Heading.** `Level 1 - 268 / 500 -54%` means 268 of the level's 500 words are
words you have already seen, which is 54%. The heading sticks to the top while
you scroll through the level. Where "seen" comes from is explained in
[Data](data.md#which-words-count-as-seen).

**Tiles.** Every word is a tile. A **dark, outlined** tile is a word you have
seen; a **light** tile is one you have not. Short words are drawn large (one or
two characters), longer ones smaller so they still fit.

**Order.** Tiles are in a fixed, scrambled order, not the order of the official
list, so you can't tell which words were taught first. The order is the same on
every visit and on every device.

**Jumping to a level.** Opening `/levels/4` (for example by tapping 4 on the
[HSK screen](hsk-page.md)) scrolls straight to Level 4; see
[the screenshot](hsk-page.md#open-a-level).

## Look up a word

Tap a tile to see its pinyin and English meaning.

![The pinyin and meaning of 衣服 (clothes), desktop](../e2e/__screenshots__/desktop/word-popup.png)

| Tablet                                                                                            | Mobile                                                                                            |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| ![The pinyin and meaning of 衣服 (clothes), tablet](../e2e/__screenshots__/tablet/word-popup.png) | ![The pinyin and meaning of 衣服 (clothes), mobile](../e2e/__screenshots__/mobile/word-popup.png) |

- On desktop the details open as a popover just below the tile; on tablet and
  phone they open as a sheet at the bottom of the screen.
- The rest of the page is dimmed. Tap the dimmed area (or the same tile again)
  to close the details.
- Only one word is open at a time.

## Filter

The bottom bar has two buttons: **Filter** (magnifying glass) and **Settings**
(gear). Tap Filter to open the filter panel above the bar. Tap the button again
to close it.

![The filter panel, still empty, desktop](../e2e/__screenshots__/desktop/filter-open.png)

| Tablet                                                                                  | Mobile                                                                                  |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| ![The filter panel, still empty, tablet](../e2e/__screenshots__/tablet/filter-open.png) | ![The filter panel, still empty, mobile](../e2e/__screenshots__/mobile/filter-open.png) |

Type to narrow the grid. A word matches if what you typed appears in its
Chinese, its pinyin or its English meaning:

- Tone marks don't matter: `ai` finds `ài hào`.
- Case doesn't matter.
- The letters must appear in the same order and close together; they don't
  have to be next to each other.

![Filtering for "hobby", desktop](../e2e/__screenshots__/desktop/filter-results.png)

| Tablet                                                                             | Mobile                                                                             |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| ![Filtering for "hobby", tablet](../e2e/__screenshots__/tablet/filter-results.png) | ![Filtering for "hobby", mobile](../e2e/__screenshots__/mobile/filter-results.png) |

Levels without a match stay on screen as empty boxes, so you can still see
which levels contain matches. The progress numbers in the headings always
count the whole level, not just the matches. The filter stays applied when you
close the panel.

> **Known limitation:** when you reopen the panel the box is empty even though
> the filter is still applied. To clear the filter, type any character and
> delete it.

## Settings: old or new HSK

Tap Settings to open the settings panel. **HSK** chooses the word list:

- **New** (the default): the revised list, 5,456 words in six levels.
- **Old**: the original list, 5,000 words in six levels.

![The settings panel with the New list selected, desktop](../e2e/__screenshots__/desktop/settings-open.png)

| Tablet                                                                                                    | Mobile                                                                                                    |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![The settings panel with the New list selected, tablet](../e2e/__screenshots__/tablet/settings-open.png) | ![The settings panel with the New list selected, mobile](../e2e/__screenshots__/mobile/settings-open.png) |

The grid switches immediately. Level sizes change too: Level 1 has 500 words
in the new list and 150 in the old one.

![The old list selected, desktop](../e2e/__screenshots__/desktop/settings-old-hsk.png)

| Tablet                                                                               | Mobile                                                                               |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| ![The old list selected, tablet](../e2e/__screenshots__/tablet/settings-old-hsk.png) | ![The old list selected, mobile](../e2e/__screenshots__/mobile/settings-old-hsk.png) |

Progress is only meaningful for the new list. For the old list every word of
levels 1–4 counts as seen, as shown above. See
[Data](data.md#which-words-count-as-seen). The setting is not remembered: after
a reload the app is back on **New**.
