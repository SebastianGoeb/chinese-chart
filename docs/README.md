# HSK Chart handbook

HSK Chart (中文) is a small web app for studying Mandarin vocabulary. It shows
every word of the HSK exam levels, how many of them you already know, and how
the HSK lists compare with real-world word frequency.

It runs entirely in the browser: no account, no server. The word lists are
static files that ship with the app (see [Data](data.md)).

This handbook shows every screen and flow of the app. Each screenshot is a
baseline of an automated test, so it always matches what the app really looks
like (see [Maintaining the handbook](maintaining.md)).

## The three screens

| Screen                | Path          | What it is for                                                             |
| --------------------- | ------------- | -------------------------------------------------------------------------- |
| [HSK](hsk-page.md)    | `/words`      | Pick one of the six levels.                                                |
| [Levels](levels.md)   | `/levels/1`…6 | Browse every word, see your progress, look words up, filter, switch lists. |
| [Compare](compare.md) | `/compare`    | See how two word lists overlap.                                            |

The top bar switches between them. The current screen is underlined in red.
**Levels** always opens at level 1; opening `/chinese-chart/` redirects to
**HSK**. (The app is served under `/chinese-chart/`; paths above are relative
to that.)

![The HSK screen with the top bar, desktop](../e2e/__screenshots__/desktop/words.png)

| Tablet                                                                              | Mobile                                                                              |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![The HSK screen with the top bar, tablet](../e2e/__screenshots__/tablet/words.png) | ![The HSK screen with the top bar, mobile](../e2e/__screenshots__/mobile/words.png) |

## Works on every screen size

Every figure in this handbook shows three devices: a desktop window
(1280 × 800), a tablet (820 × 1180) and a phone (390 × 844). The layout adapts:

- The word grid has 8 columns on desktop, 6 on tablet and 4 on phone.
- A word's details open as a popover on desktop and as a bottom sheet on
  tablet and phone.

## More

- [Data](data.md): where the word lists and your progress come from.
- [Maintaining the handbook](maintaining.md): how the screenshots are made and
  how to keep the docs current.
