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

**The words.** A green tile is a word you know. A plain tile is one
you haven't learned yet.

**What counts as known.** The words you told the app about: your level when you
first opened it, and the words you tick yourself. See
[Known words](known-words.md). A word that appears in several levels counts as
known in each of them.

**The order.** Words appear in a fixed, shuffled order, not in the order of the
official list, so a word's position says nothing about how hard it is. The order
is the same every time.

**Scrolling.** You can scroll as fast as you like. If the words can't keep up,
you see empty tiles for a moment, and they fill in as you slow down.

> **Known limitation:** your browser's own "find in page" only finds words near
> the part you are looking at. Use the [filter](#filter) to search all of them.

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
  green when you know it, and the level's count updates. The whole row is the
  tap target, so it's easy to hit on a phone.
- The rest of the page is dimmed. Tap the dimmed area, or the word again, to
  close the details.

![Ticking "I know this word" for 爱情, computer](../e2e/__screenshots__/desktop/word-checked.png)

| Tablet                                                                                         | Phone                                                                                         |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ![Ticking "I know this word" for 爱情, tablet](../e2e/__screenshots__/tablet/word-checked.png) | ![Ticking "I know this word" for 爱情, phone](../e2e/__screenshots__/mobile/word-checked.png) |

Your choice is remembered the next time you open the app. To change many words
in a row, see [Mark many words quickly](#mark-many-words-quickly).

### Words that share a headword

Some words are written the same but are different words: 点 is a measure word
at Level 1 and a verb at Level 2, and 还 is read _hái_ or _huán_. The lists
keep them apart, and so do your known words: ticking one does not tick the
other. The panel tells them apart with a label after the pinyin, such as
`diǎn · verb`. The label is the pinyin when that is what differs, else the part
of speech, else both, else a number, so it is short and says what the word is.

![The panel of the verb 点 at Level 2, computer](../e2e/__screenshots__/desktop/word-sense.png)

| Tablet                                                                                       | Phone                                                                                       |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| ![The panel of the verb 点 at Level 2, tablet](../e2e/__screenshots__/tablet/word-sense.png) | ![The panel of the verb 点 at Level 2, phone](../e2e/__screenshots__/mobile/word-sense.png) |

> **Known limitation:** the English meaning comes from a dictionary that does not
> give a part of speech, so two words with the same headword and pinyin show the
> same meaning.

## Mark many words quickly

To go through a level and tick off words one after another, tap **Mark words**
(the check mark in the bar at the bottom). While it is on, one tap on a word
marks it as known, and another tap marks it as unknown again.

![Marking words, with three words switched to unknown, computer](../e2e/__screenshots__/desktop/mark-words.png)

| Tablet                                                                                                       | Phone                                                                                                       |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| ![Marking words, with three words switched to unknown, tablet](../e2e/__screenshots__/tablet/mark-words.png) | ![Marking words, with three words switched to unknown, phone](../e2e/__screenshots__/mobile/mark-words.png) |

- The button and a line above the bar are red while it is on. Tap **Mark words**
  again to turn it off, so a tap looks a word up again.
- A tile sinks in when you touch it and changes when you let go. If you touched
  the wrong one, slide your finger away before letting go.
- Every tap is saved right away.
- It works together with the [filter](#filter), so you can mark just the matches.
- It turns itself off when you go to another tab.

## Filter

The bar at the bottom has three buttons: **Filter** (magnifying glass),
[**Mark words**](#mark-many-words-quickly) (check mark) and [**Settings**](#settings) (gear). Tap Filter to open a box above the bar. Tap the button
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

## Settings

Tap **Settings** (the gear in the bar at the bottom) to open a sidebar on the
right. It has the [zoom](#settings-zoom), the
[HSK list](#settings-hsk-20-or-hsk-30) and a link to
[Known words](known-words.md), where you set your level and back up your words.

![The settings sidebar, computer](../e2e/__screenshots__/desktop/settings-open.png)

| Tablet                                                                           | Phone                                                                           |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ![The settings sidebar, tablet](../e2e/__screenshots__/tablet/settings-open.png) | ![The settings sidebar, phone](../e2e/__screenshots__/mobile/settings-open.png) |

The words change behind it as you choose. To close it, tap the cross or anywhere
next to the sidebar, or press Escape.

## Settings: zoom

Choose a **Zoom** to see more words at once, or bigger ones:

| Zoom                   | Words next to each other on a phone | Tablet | Computer |
| ---------------------- | ----------------------------------- | ------ | -------- |
| **100%** (the default) | 4                                   | 6      | 8        |
| **50%**                | 8                                   | 12     | 16       |
| **25%**                | 16                                  | 24     | 32       |

At **5%** the words turn into small squares, so you can see your progress in
all levels at once:

![Zoomed out to 5%: every level at once, computer](../e2e/__screenshots__/desktop/zoom-5.png)

| Tablet                                                                                     | Phone                                                                                     |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| ![Zoomed out to 5%: every level at once, tablet](../e2e/__screenshots__/tablet/zoom-5.png) | ![Zoomed out to 5%: every level at once, phone](../e2e/__screenshots__/mobile/zoom-5.png) |

- Every square is a word: green if you know it, pale if you don't. The words you
  know come first, so a level that is one third green is one third learned.
- The squares are too small to tap. **Mark words** is off until you zoom in.
- The [filter](#filter) works here too: only the matching words are left.

At 25% there are hundreds of words on the screen. They are tiny, but you can
see at a glance how much of a level you know:

![Zoomed out to 25%, computer](../e2e/__screenshots__/desktop/zoom-25.png)

| Tablet                                                                  | Phone                                                                  |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ![Zoomed out to 25%, tablet](../e2e/__screenshots__/tablet/zoom-25.png) | ![Zoomed out to 25%, phone](../e2e/__screenshots__/mobile/zoom-25.png) |

At 50% most words are still easy to read:

![Zoomed out to 50%, computer](../e2e/__screenshots__/desktop/zoom-50.png)

| Tablet                                                                  | Phone                                                                  |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ![Zoomed out to 50%, tablet](../e2e/__screenshots__/tablet/zoom-50.png) | ![Zoomed out to 50%, phone](../e2e/__screenshots__/mobile/zoom-50.png) |

You stay at the same place in the list when you zoom between 25%, 50% and 100%,
and tapping a word works the same at each of them. At 5% the levels fit on
most screens, so zooming in from there starts at the top.

![A word opened at 25%, computer](../e2e/__screenshots__/desktop/zoom-word-popup.png)

| Tablet                                                                             | Phone                                                                             |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![A word opened at 25%, tablet](../e2e/__screenshots__/tablet/zoom-word-popup.png) | ![A word opened at 25%, phone](../e2e/__screenshots__/mobile/zoom-word-popup.png) |

The choice is not remembered: when you reload the page it is back on **100%**.

## Settings: HSK 2.0 or HSK 3.0

**HSK** chooses which word list you
see:

- **HSK 3.0** (the default): the current list, from the 2025 syllabus that the
  exam follows. It has 11,000 words: levels 1–6 and one list for levels 7–9.
- **HSK 2.0**: the previous list, 5,000 words in six levels.

The words change right away. The levels are different sizes too: Level 1 has 300
words in HSK 3.0 and 150 in HSK 2.0.

![HSK 2.0 selected, computer](../e2e/__screenshots__/desktop/settings-old-hsk.png)

| Tablet                                                                          | Phone                                                                          |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| ![HSK 2.0 selected, tablet](../e2e/__screenshots__/tablet/settings-old-hsk.png) | ![HSK 2.0 selected, phone](../e2e/__screenshots__/mobile/settings-old-hsk.png) |

The choice is not remembered: when you reload the page it is back on **HSK 3.0**.
Your known words are shared by both lists: a word counts as known in either list
when it is the same word, with the same Chinese and the same label. That is so
for 4,850 of HSK 2.0's 5,000 words. 148 words are only in HSK 2.0 and are not
in HSK 3.0, and two repeated words (过 and 对) are labelled differently, so
those few stay unticked in the other list.
