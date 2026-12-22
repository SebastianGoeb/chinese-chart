# Deployment

Vercel builds and hosts the app from this repository.

| Push to          | Result                                              |
| ---------------- | --------------------------------------------------- |
| `main`           | The live site is updated.                           |
| Any other branch | A preview with its own address, linked from the PR. |

GitHub Actions runs the tests, not the deployment. `main` only accepts pull
requests whose tests pass, which is what keeps a broken build off the live site.

## Try a pull request

1. Open the preview link that Vercel adds to the pull request.
2. Sign in to Vercel if it asks you to.
3. Pick your known words. Every address stores its own, so nothing you do in a
   preview touches the words on the live site.

A new push updates the preview. The app is saved for offline use there too, so
if you had it open before, reload twice to see the new version.

## Configuration

The build settings are in `vercel.json`. Its rewrite opens the app on every
address that is not a file, so a link like `/levels/3` works. The domain is set
in the Vercel project.
