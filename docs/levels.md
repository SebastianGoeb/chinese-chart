# Levels

The second tab shows every word of the HSK, level by level. This is where you
will spend most of your time.

![The Levels tab, starting with Level 1, computer](../e2e/__screenshots__/desktop/level-1.png)

| Tablet                                                                                      | Phone                                                                                      |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ![The Levels tab, starting with Level 1, tablet](../e2e/__screenshots__/tablet/level-1.png) | ![The Levels tab, starting with Level 1, phone](../e2e/__screenshots__/mobile/level-1.png) |

## Reading a level

Each level is a box with a title and a grid of words.

**The title.** `Level 1 - 300 / 300 -100%` means you know all 300 of the level's
300 words, which is 100%. Levels 7 to 9 are one list, titled `Level 7–9`. The title stays at the top while you scroll through the
level.

**The words.** A dark, outlined tile is a word you know. A light tile is one
you haven't learned yet.

**What counts as known.** The words you told the app about: your level when you
first opened it, and the words you tick yourself. See
[Known words](known-words.md). A word that appears in several levels counts as
known in each of them.

**The order.** Words appear in a fixed, shuffled order, not in the order of the
official list, so a word's position says nothing about how hard it is. The order
is the same every time.

**Jumping to a level.** Tapping a level on the [HSK tab](hsk.md#open-a-level)
opens this tab at that level.

## Look up a word

Tap a word to see its pinyin and its English meaning, and to say whether you
know it. A few words have no English meaning yet; their panel shows only the
pinyin.

![The pinyin and meaning of 衣服 (clothes), computer](../e2e/__screenshots__/desktop/word-popup.png)

| Tablet                                                                                            | Phone                                                                                            |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| ![The pinyin and meaning of 衣服 (clothes), tablet](../e2e/__screenshots__/tablet/word-popup.png) | ![The pinyin and meaning of 衣服 (clothes), phone](../e2e/__screenshots__/mobile/word-popup.png) |

- On a computer the details appear just below the word. On a tablet or phone
  they appear in a panel at the bottom.
- Tick **I know this word** (or untick it) to change the word. The tile turns
  dark when you know it, and the level's count updates. The whole row is the
  tap target, so it's easy to hit on a phone.
- The rest of the page is dimmed. Tap the dimmed area, or the word again, to
  close the details.

![Ticking "I know this word" for 爱情, computer](../e2e/__screenshots__/desktop/word-checked.png)

| Tablet                                                                                         | Phone                                                                                         |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ![Ticking "I know this word" for 爱情, tablet](../e2e/__screenshots__/tablet/word-checked.png) | ![Ticking "I know this word" for 爱情, phone](../e2e/__screenshots__/mobile/word-checked.png) |

Your choice is remembered the next time you open the app.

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

## Settings: HSK 2.0 or HSK 3.0

Tap Settings to open the settings panel. **HSK** chooses which word list you
see:

- **HSK 3.0** (the default): the current list, from the 2025 syllabus that the
  exam follows. It has 11,000 words: levels 1–6 and one list for levels 7–9.
- **HSK 2.0**: the previous list, 5,000 words in six levels.

![The settings panel with HSK 3.0 selected, computer](../e2e/__screenshots__/desktop/settings-open.png)

| Tablet                                                                                               | Phone                                                                                               |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| ![The settings panel with HSK 3.0 selected, tablet](../e2e/__screenshots__/tablet/settings-open.png) | ![The settings panel with HSK 3.0 selected, phone](../e2e/__screenshots__/mobile/settings-open.png) |

The words change right away. The levels are different sizes too: Level 1 has 300
words in HSK 3.0 and 150 in HSK 2.0.

![HSK 2.0 selected, computer](../e2e/__screenshots__/desktop/settings-old-hsk.png)

| Tablet                                                                          | Phone                                                                          |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| ![HSK 2.0 selected, tablet](../e2e/__screenshots__/tablet/settings-old-hsk.png) | ![HSK 2.0 selected, phone](../e2e/__screenshots__/mobile/settings-old-hsk.png) |

The choice is not remembered: when you reload the page it is back on **HSK 3.0**.
Your known words are the same for both lists, because a word is the same word in
either.

Settings also links to [Known words](known-words.md), where you set your level
and back up your words.
