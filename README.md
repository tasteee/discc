# discc

A quiet place for your music at **discc.app**. The frontend is a Svelte 5 single-page app built with Vite and `@tasteee/zest@2.0.0-rc.2`. Cloudflare Pages serves the static build and runs the existing Worker for sign-in, uploads, streaming, and link previews.

## Routes

| Page | Example |
| --- | --- |
| Artist | `/tasteink` |
| Track | `/tasteink/track/safeword` |
| Playlists | `/tasteink?tab=playlists` |
| Playlist | `/tasteink/playlist/late-night-drafts` |
| Embed | `/embed/tasteink/track/safeword` |
| Sign in | `/signin` |
| Artist settings and uploads | `/studio` redirects signed-in artists to their page |

Renamed tracks and playlists keep their old paths through redirects.

## Develop

Use Node.js 22.19 or newer and npm. Run commands from the repository root.

```sh
npm ci
npm run dev        # http://localhost:5200, visual demo catalog
npm run typecheck
node --test        # shared player recovery tests
npm run build      # dist/ contains the app and _worker.js
npm run preview    # http://localhost:5201, local Pages, D1 and R2
```

The visual demo includes example metadata. To test playback, upload a file you have permission to use in the local Pages preview. To test sign-in without sending email, put `DEV_SHOW_LINKS=true` in a local `.dev.vars` file. Use the sign-in link shown on screen, create your artist page, then upload a track. Never enable `DEV_SHOW_LINKS` in a deployed environment.

The Worker uses `/api/*` for catalog and studio requests and `/media/*` to stream R2 objects with byte ranges. It applies the existing D1 migrations and records them in `d1_migrations`. The UI and shared audio player live under `src/`, and the Worker source is under `server/`.

## Cloudflare Pages

Create or connect the Pages project **tracks** in the Cloudflare account that owns the existing resources. For a Git-integrated Pages project, set the production branch to `main`, leave the root directory at the repository root, set the build command to `npm run build`, and set the output directory to `dist`. For a Direct Upload project, build locally and use `npm run deploy -- --branch <branch>`.

The Wrangler config uses these bindings in both preview and production.

| Binding | Existing resource |
| --- | --- |
| `DB` | D1 `discc-db`, found by its ID |
| `MEDIA` | R2 `femes-media` |

The Pages project and the R2 bucket keep their original names. Cloudflare finds both by name, so changing either one here would disconnect the live site.

Set `RESEND_API_KEY` as a secret and `MAIL_FROM` to a verified Resend sender such as `discc <hello@discc.app>` for both environments. The built-in Resend onboarding sender can send only to the account's own email address.

On the Pages preview, verify that `/api/health` reports `database`, `media`, and `email` as `true`, and that the table list includes `artists`, `tracks`, and `playlists`. Check existing artist, track, playlist, and embed URLs. Because the preview uses the existing stores, sign in and test upload and playback with a designated test artist and test media. Then attach `discc.app` in Pages and repeat the checks on the custom domain. The old monorepo app stays deployed until the production checks pass.

## GitHub Pages preview

The GitHub Pages workflow builds and deploys a static preview on each push to `main`, including merges. It uses the demo catalog for the public pages. The Cloudflare Pages build provides live sign-in, uploads, and streaming.

Run `npm run build:github-pages` to generate the preview in `dist-github-pages/`. Set `GITHUB_PAGES_BASE_PATH` to `/` plus the repository name, to match the project URL on GitHub Pages.
