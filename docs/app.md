# What the app looks like

These screenshots are the test baselines (`e2e/__screenshots__/`, stored in
Git LFS). The screenshot tests fail if the app stops matching them, so this
page can't silently drift from the product.

Regenerate after an intentional UI change with `npm run test:e2e:update`.

## Words (`/words`)

The six HSK levels, as entry points into the level views.

| Desktop                                                     | Tablet                                                    | Mobile                                                    |
| ----------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------- |
| ![words, desktop](../e2e/__screenshots__/desktop/words.png) | ![words, tablet](../e2e/__screenshots__/tablet/words.png) | ![words, mobile](../e2e/__screenshots__/mobile/words.png) |

## Level 1 (`/levels/1`)

Every word in the level. Darker tiles are words with a study interval in the
imported Anki data.

| Desktop                                                         | Tablet                                                        | Mobile                                                        |
| --------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| ![level 1, desktop](../e2e/__screenshots__/desktop/level-1.png) | ![level 1, tablet](../e2e/__screenshots__/tablet/level-1.png) | ![level 1, mobile](../e2e/__screenshots__/mobile/level-1.png) |
