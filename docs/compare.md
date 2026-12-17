# Compare screen

`/compare`: how much do two word lists overlap? For example: how many of the
level 1 words are among the 300 most frequent words in film subtitles?

![Comparing New HSK with itself, desktop](../e2e/__screenshots__/desktop/compare.png)

| Tablet                                                                              | Mobile                                                                              |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![Comparing New HSK with itself, tablet](../e2e/__screenshots__/tablet/compare.png) | ![Comparing New HSK with itself, mobile](../e2e/__screenshots__/mobile/compare.png) |

## Choose two lists

Two drop-downs at the top choose the lists. Each list is split into groups:

| List    | Groups                                                         |
| ------- | -------------------------------------------------------------- |
| New HSK | The six levels (`1` … `6`).                                    |
| Subtlex | Frequency ranks (word frequencies from film and TV subtitles). |
| 活着    | Frequency ranks (word frequencies from the text 活着).         |

Frequency lists are grouped by rank: `300` means the 300 most frequent words,
`1000` the words ranked 301–1000, then `3000`, `10000`, `30000` and `100000`
in the same way.

## Read the table

The left list gives the rows, the right list the columns. **Each cell is the
number of distinct words that are in both the row's group and the column's
group.**

![New HSK (rows) against Subtlex (columns), desktop](../e2e/__screenshots__/desktop/compare-subtlex.png)

| Tablet                                                                                                 | Mobile                                                                                                 |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| ![New HSK (rows) against Subtlex (columns), tablet](../e2e/__screenshots__/tablet/compare-subtlex.png) | ![New HSK (rows) against Subtlex (columns), mobile](../e2e/__screenshots__/mobile/compare-subtlex.png) |

For example, row `1`, column `300` is 147: of the New HSK level 1 words, 147
are among the 300 most frequent Subtlex words. Row `6`, column `100000` is 67:
level 6 words ranked between 30,001 and 100,000.

The **n/a** column and row hold the words that are missing from the other
list: row `1`, column `n/a` (43) counts level 1 words that are not in Subtlex
at all, and row `n/a`, column `300` (52) counts top-300 Subtlex words that are
in no HSK level.

Comparing a list with itself (the starting point, see the first screenshot)
is a quick way to see its structure: the diagonal is the number of distinct
words per level, and the small numbers off the diagonal are words that are
listed under more than one level, such as 还 in level 1.

## Swap

The round button between the drop-downs exchanges the two lists, which turns
the table around: rows become columns.

![The same comparison, swapped, desktop](../e2e/__screenshots__/desktop/compare-swapped.png)

| Tablet                                                                                     | Mobile                                                                                     |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| ![The same comparison, swapped, tablet](../e2e/__screenshots__/tablet/compare-swapped.png) | ![The same comparison, swapped, mobile](../e2e/__screenshots__/mobile/compare-swapped.png) |
