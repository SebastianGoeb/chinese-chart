# HSK Chart (中文)

A web app for studying Mandarin vocabulary: browse every HSK word level by
level, see how many you already know, look words up, and compare the HSK lists
with word-frequency lists.

Open the app: <https://sebastiangoeb.github.io/chinese-chart/>

**[Read the handbook](docs/README.md)**: how to use the app, with screenshots
for computer, tablet and phone.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173/
```

## Scripts

| Command                 | What it does                                           |
| ----------------------- | ------------------------------------------------------ |
| `npm run dev`           | Dev server with hot reload.                            |
| `npm run build`         | Type-check and build to `dist/`.                       |
| `npm test`              | Unit tests and the handbook checks (Vitest).           |
| `npm run test:coverage` | The same, failing below 100% line and branch coverage. |
| `npm run test:e2e`      | Screenshot tests (Playwright); see below.              |
| `npm run lint`          | ESLint.                                                |
| `npm run format`        | Prettier.                                              |

## Screenshot tests and the handbook

The handbook's screenshots are the baselines of the Playwright tests in `e2e/`,
stored in Git LFS (run `git lfs pull` if they look like text files). After a
UI change, re-render them in the same container CI uses:

```bash
npm run test:e2e:docker:update
```

Details in [Maintaining the app and the handbook](docs/development/maintaining.md).

## Developer docs

- [Data](docs/development/data.md): where the word lists come from, and how
  known words are stored.
- [Maintaining the app and the handbook](docs/development/maintaining.md): how
  the screenshots are made and how to keep the docs current.

## Deployment

Vercel hosts the app and gives every pull request a preview you can try before
merging. See [Deployment](docs/development/deployment.md).

Built with [SolidJS](https://solidjs.com), Vite and Tailwind CSS.
