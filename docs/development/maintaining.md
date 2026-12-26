# Maintaining the handbook

For people working on the app. The [handbook](../README.md) itself is written for its users.

Docs that describe a UI go out of date as soon as the UI changes. To prevent
that, every screenshot in this handbook is produced by a test and compared on
every run. If the app and the handbook disagree, a test fails.

## How it fits together

- `e2e/handbook.e2e.ts` is the source of the screenshots. Each test is one
  section of the handbook: it drives the app through a flow, asserts on roles
  and text, then takes a screenshot.
- The screenshots are the test baselines: `e2e/__screenshots__/<device>/<name>.png`,
  one set each for `desktop`, `tablet` and `mobile`. They are stored in Git LFS.
- The pages in `docs/` embed those files. Nothing is copied.
- `scripts/handbook.test.ts` (part of `npm test`) fails when a link in the docs is
  broken, a screenshot is missing for one of the devices, or a baseline is not
  shown in any page.

## Change something in the UI

1. Change the app.
2. Re-render the baselines in the same container CI uses, so fonts and
   anti-aliasing are identical everywhere:

   ```bash
   npm run test:e2e:docker:update
   ```

   (`npm run test:e2e:update` also works, but rendering on a different OS can
   differ by a few pixels; treat those baselines as provisional until CI
   passes.)

3. Review the changed images as diffs in the pull request on github.com.
4. Update the prose next to them if the behaviour changed.

## Colours

All colours are defined once, in the `@theme` block of `src/index.css`, and each
has one job. Tailwind's own colours are switched off, so a class such as
`bg-red-500` does nothing.

| Colour                    | Use it for                                              |
| ------------------------- | ------------------------------------------------------- |
| `paper`, `surface`, `bar` | The page, the cards and panels on it, the two bars      |
| `line`, `line-strong`     | Outlines of quiet things, outlines of boxes and buttons |
| `ink`, `ink-muted`        | Text                                                    |
| `accent` (seal red)       | What is active or is the main action, and errors        |
| `dimmed`                  | The page behind an open word or the settings            |
| `known`, `known-*` (jade) | Words the user knows, and nothing else                  |

The `known-*` tints get deeper as the tiles get smaller, because small areas of
colour look paler. `scripts/theme.test.ts` checks that text stays readable. The
app icon and the browser bar repeat `accent` and `bar`; the same test keeps them
in step.

## Add a screen or flow

1. Add a test to `e2e/handbook.e2e.ts`: assert something readable
   (`getByRole`, `getByText`), then call `shot(page, "my-screenshot")`.
2. Run `npm run test:e2e:docker:update` to create the three baselines.
3. Show it on the right page with this pattern (desktop full width; tablet and
   phone next to each other underneath):

   ```markdown
   ![Description, desktop](../e2e/__screenshots__/desktop/my-screenshot.png)

   | Tablet                                                                  | Mobile                                                                  |
   | ----------------------------------------------------------------------- | ----------------------------------------------------------------------- |
   | ![Description, tablet](../e2e/__screenshots__/tablet/my-screenshot.png) | ![Description, mobile](../e2e/__screenshots__/mobile/my-screenshot.png) |
   ```

   On the Levels tab only the words near the screen are on the page. Use
   `scrollToWord` in a test to get to another one.

4. Run `npm test`. It tells you if a link or screenshot is missing.

## Run the checks

```bash
npm test               # unit tests and the docs checks (watch mode)
npm run test:coverage  # the same, once; fails below 100% line/branch coverage
npm run test:e2e       # screenshot tests against the baselines
```

Every line and branch of `src/` must run in a unit or component test; the
threshold is set in `vite.config.ts` and enforced by CI. Services are tested
with input/output tables, components with Testing Library against a stubbed
`fetch` (`src/test/fetch.ts`). The Playwright tests above cover the documented
scenarios in a real browser.

CI runs the screenshot tests for every pull request inside
`mcr.microsoft.com/playwright`, pinned to the Playwright version in
`package.json`. Keep the two versions in sync when upgrading Playwright.

Run `git lfs pull` after cloning if the screenshots show up as small text
files instead of images.
