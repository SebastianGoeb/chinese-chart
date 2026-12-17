# Compare

The third tab shows how much two word lists overlap. For example: how many of
the Level 1 words are among the 300 most common words in film subtitles?

![Comparing the New HSK list with itself, computer](../e2e/__screenshots__/desktop/compare.png)

| Tablet                                                                                       | Phone                                                                                       |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| ![Comparing the New HSK list with itself, tablet](../e2e/__screenshots__/tablet/compare.png) | ![Comparing the New HSK list with itself, phone](../e2e/__screenshots__/mobile/compare.png) |

## Choose two lists

Two drop-down menus at the top choose the lists to compare:

| List    | What it is                                        |
| ------- | ------------------------------------------------- |
| New HSK | The six levels of the new HSK list.               |
| Subtlex | How common each word is in film and TV subtitles. |
| 活着    | How common each word is in the text 活着.         |

The lists of common words are split by rank. `300` is the 300 most common words.
`1000` is the words from the 301st to the 1000th most common, and `3000`,
`10000`, `30000` and `100000` continue the same way.

## Reading the table

The list on the left gives the rows and the list on the right gives the columns.
**Each number is how many words are in both that row's group and that column's
group.** A word that is in both is counted once.

![New HSK (rows) compared with Subtlex (columns), computer](../e2e/__screenshots__/desktop/compare-subtlex.png)

| Tablet                                                                                                       | Phone                                                                                                       |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| ![New HSK (rows) compared with Subtlex (columns), tablet](../e2e/__screenshots__/tablet/compare-subtlex.png) | ![New HSK (rows) compared with Subtlex (columns), phone](../e2e/__screenshots__/mobile/compare-subtlex.png) |

For example, in row `1`, column `300` the number is 147: 147 of the Level 1 words
are among the 300 most common words in subtitles. Row `6`, column `100000` is 67:
67 of the Level 6 words rank between 30,001 and 100,000.

The **n/a** column and row count words that are missing from the other list.
Row `1`, column `n/a` is 43: 43 Level 1 words don't appear in Subtlex at all.
Row `n/a`, column `300` is 52: 52 of the 300 most common subtitle words are in no
HSK level.

When you open the tab it compares New HSK with itself. That is a quick way to
see how big each level is: the numbers from top left to bottom right are the
level sizes. The small numbers elsewhere are words that are listed under more
than one level, like 还 in Level 1.

## Swap

The round button between the menus swaps the two lists. Rows become columns and
columns become rows.

![The same comparison, swapped, computer](../e2e/__screenshots__/desktop/compare-swapped.png)

| Tablet                                                                                     | Phone                                                                                     |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| ![The same comparison, swapped, tablet](../e2e/__screenshots__/tablet/compare-swapped.png) | ![The same comparison, swapped, phone](../e2e/__screenshots__/mobile/compare-swapped.png) |
