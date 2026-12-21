# ByteQuest — Digital skills for life

ByteQuest is an independent educational project designed to develop students' digital literacy and independence. The core learning experience is free for learners.

## Repository structure

- `index.html` — Brand landing page.
- `learn/` — Exact source snapshot of the existing ByteQuest game (previously hosted in Ctrl-Academy), including its assets, tests, documentation and standalone file.
- `educators/` — Classroom pilot and curriculum context.
- `partnerships/` — Educational partnership vision.
- `privacy/` — Current privacy and safe-use information.
- `site-assets/` — Landing-page styling, separate from the game.
- `docs/pilot-guide.md` — Initial teacher implementation guide.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000
```

Visit http://localhost:8000/ for the landing site or http://localhost:8000/learn/ for the original game. To run original game development/tests, run its server from `learn/` and follow [the preserved original README](learn/README.md).

## GitHub Pages

Deploy this repository's `main` branch from the root folder using Settings → Pages. The intended landing page is https://kkieren999.github.io/ByteQuest/ and the intended game link is https://kkieren999.github.io/ByteQuest/learn/. These URLs require Pages to be enabled.

All new navigation and assets are relative so project-site deployment works beneath the repository path. Existing game files are preserved in `learn/` from source commit `d212c70eb5d1fb64330807becaed1b03a9e1117d`. The source repository was not modified. Original documentation may still reference the old URL. The historical `_sync/` code is preserved as source; no cloud worker is deployed by this site.

The game relies on browser-local storage; both project paths share the same GitHub Pages origin. Keeping the existing save key unchanged should allow the same browser profile to access earlier progress. A move to a different domain, browser or profile does not automatically migrate that data.

## Responsible use

The landing pages add no analytics, sign-up forms or student accounts. Refer to [Privacy & safety](privacy/) and [the original game's documentation](learn/README.md). The game includes simulations and third-party artwork; rights and school approval should be reviewed before wider use. The initiative is not represented as endorsed or formally approved. No new software licence is imposed by this restructure.
