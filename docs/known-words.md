# Known words

HSK Chart keeps track of which words you know. You tell it once where you
stand, then fine-tune word by word as you learn. Everything is stored in your
browser, on your device; nothing is sent anywhere.

## The first time

The first time you open the app it asks what you already know:

![The first visit, asking for your level, computer](../e2e/__screenshots__/desktop/known-words-first-visit.png)

| Tablet                                                                                                       | Phone                                                                                                       |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| ![The first visit, asking for your level, tablet](../e2e/__screenshots__/tablet/known-words-first-visit.png) | ![The first visit, asking for your level, phone](../e2e/__screenshots__/mobile/known-words-first-visit.png) |

Choose the list you studied from under **Start from**, then the highest level
you know completely ("none yet" is fine) and tap **Apply**. Every word up to
that level counts as known, and the [Levels tab](levels.md) opens.

The list matters, because the levels are not the same words: HSK 2.0 level 4 is
not HSK 3.0 level 4. **HSK 3.0** is the current list, and the only one with
**Level 7–9**. **HSK 2.0** is the previous list, which many textbooks still
follow. The page starts on the list the Levels tab is showing, and choosing a
list here does not change that one. Words that are the same in both lists carry
over; see [Settings](levels.md#settings-hsk-20-or-hsk-30).

## Change your level later

Open the page again from the [settings](settings.md) (the gear at the top right), then
**Known words**.

![The Known words page for someone who already knows words, computer](../e2e/__screenshots__/desktop/known-words.png)

| Tablet                                                                                                             | Phone                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| ![The Known words page for someone who already knows words, tablet](../e2e/__screenshots__/tablet/known-words.png) | ![The Known words page for someone who already knows words, phone](../e2e/__screenshots__/mobile/known-words.png) |

Choose a list and a level, and what to do with the words you know now:

- **Merge** (the default) adds the level's words to the ones you know. Nothing
  you know is lost.
- **Replace** forgets what you know now and starts again from the level. Use it
  to correct yourself, or to start over with "none yet".

The choice only appears once you know at least one word.

To mark single words, tap them on the Levels tab: see
[Look up a word](levels.md#look-up-a-word). To mark many in a row with one tap
each, see [Mark many words quickly](levels.md#mark-many-words-quickly).

## Backup

Your words live only in this browser. If you clear the browser's data, or
switch to another browser or device, they are gone. Keep a copy:

- **Export** saves your words to a file, `hsk-chart-known-words.json`.
- **Import** reads such a file. It follows the same **Merge** / **Replace**
  choice as a level does.

![The message for a file that is not a backup, computer](../e2e/__screenshots__/desktop/known-words-bad-backup.png)

| Tablet                                                                                                           | Phone                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| ![The message for a file that is not a backup, tablet](../e2e/__screenshots__/tablet/known-words-bad-backup.png) | ![The message for a file that is not a backup, phone](../e2e/__screenshots__/mobile/known-words-bad-backup.png) |

A file that was not exported from HSK Chart is refused and your words stay as
they were.

> **Tip:** if you [install the app](install.md), the browser is much less likely
> to clear your words by itself, but a backup file is still the only safe copy.
