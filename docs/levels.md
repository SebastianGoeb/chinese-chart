# Levels

The second tab shows every word of the HSK, level by level. This is where you
will spend most of your time.

![The Levels tab, starting with Level 1, computer](../e2e/__screenshots__/desktop/level-1.png)

| Tablet                                                                                      | Phone                                                                                      |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ![The Levels tab, starting with Level 1, tablet](../e2e/__screenshots__/tablet/level-1.png) | ![The Levels tab, starting with Level 1, phone](../e2e/__screenshots__/mobile/level-1.png) |

## Reading a level

Each level is a box with a title and a grid of words.

**The title.** `Level 1 - 268 / 500 -54%` means you know 268 of the level's 500
words, which is 54%. The title stays at the top while you scroll through the
level.

**The words.** A dark, outlined tile is a word you know. A light tile is one
you haven't learned yet. Long words are shown smaller so they fit.

**What counts as known.** Words you have studied in Anki (your flashcards) count
as known. For now, every word in levels 1–4 of the old HSK list also counts as
known, as a stand-in for progress in Pleco, which can't be imported yet.

**The order.** Words appear in a fixed, shuffled order, not in the order of the
official list, so a word's position says nothing about how hard it is. The order
is the same every time and on every device.

**Jumping to a level.** Tapping a level on the [HSK tab](hsk.md#open-a-level)
opens this tab at that level.

## Look up a word

Tap a word to see its pinyin and its English meaning.

![The pinyin and meaning of 衣服 (clothes), computer](../e2e/__screenshots__/desktop/word-popup.png)

| Tablet                                                                                            | Phone                                                                                            |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| ![The pinyin and meaning of 衣服 (clothes), tablet](../e2e/__screenshots__/tablet/word-popup.png) | ![The pinyin and meaning of 衣服 (clothes), phone](../e2e/__screenshots__/mobile/word-popup.png) |

- On a computer the details appear just below the word. On a tablet or phone
  they appear in a panel at the bottom.
- The rest of the page is dimmed. Tap the dimmed area, or the word again, to
  close the details.
- Only one word is open at a time.

## Filter

The bar at the bottom has two buttons: **Filter** (magnifying glass) and
**Settings** (gear). Tap Filter to open a box above the bar. Tap the button
again to close it.

![The filter box, still empty, computer](../e2e/__screenshots__/desktop/filter-open.png)

| Tablet                                                                                | Phone                                                                                |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| ![The filter box, still empty, tablet](../e2e/__screenshots__/tablet/filter-open.png) | ![The filter box, still empty, phone](../e2e/__screenshots__/mobile/filter-open.png) |

Type to narrow down the words. A word stays visible if what you typed appears in
its Chinese, its pinyin or its English meaning:

- Tone marks don't matter: `ai` finds `ài hào`.
- Capital letters don't matter.
- Your letters have to come in the same order and fairly close together, but
  not necessarily directly next to each other.

![Filtering for "hobby", computer](../e2e/__screenshots__/desktop/filter-results.png)

| Tablet                                                                             | Phone                                                                             |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Filtering for "hobby", tablet](../e2e/__screenshots__/tablet/filter-results.png) | ![Filtering for "hobby", phone](../e2e/__screenshots__/mobile/filter-results.png) |

Levels without a match stay on the page as empty boxes, so you can still see
which levels contain matches. The numbers in the titles always count the whole
level, not just the matches. The filter stays on when you close the box.

> **Known limitation:** when you reopen the box it is empty even though the
> filter is still on. To clear the filter, type any character and delete it.

## Settings: old or new HSK

Tap Settings to open the settings panel. **HSK** chooses which word list you
see:

- **New** (the default): the revised list, 5,456 words in six levels.
- **Old**: the original list, 5,000 words in six levels.

![The settings panel with the New list selected, computer](../e2e/__screenshots__/desktop/settings-open.png)

| Tablet                                                                                                    | Phone                                                                                                    |
| --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| ![The settings panel with the New list selected, tablet](../e2e/__screenshots__/tablet/settings-open.png) | ![The settings panel with the New list selected, phone](../e2e/__screenshots__/mobile/settings-open.png) |

The words change right away. The levels are different sizes too: Level 1 has 500
words in the new list and 150 in the old one.

![The old list selected, computer](../e2e/__screenshots__/desktop/settings-old-hsk.png)

| Tablet                                                                               | Phone                                                                               |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| ![The old list selected, tablet](../e2e/__screenshots__/tablet/settings-old-hsk.png) | ![The old list selected, phone](../e2e/__screenshots__/mobile/settings-old-hsk.png) |

Progress is only a rough guide for the old list: all words of levels 1–4 show as
known (see [What counts as known](#reading-a-level)). The choice is not
remembered: when you reload the page it is back on **New**.
