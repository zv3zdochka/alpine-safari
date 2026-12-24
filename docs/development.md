# Developing Alpine

## Source map

| File | Responsibility |
| --- | --- |
| `src/main.js` | Userscript metadata, URL checks, search integration and startup |
| `src/import.js` | Local archive verification, bounded image reads and storage checks |
| `src/rotation.js` | Hourly selection, gallery, keyboard handling and image transitions |
| `src/results.js` | Lightweight results backdrop and scroll behavior |
| `src/album.json` | Scene titles, crop positions, contrast settings and loading colors |
| `src/surface.html`, `src/google-kandinsky.svg`, `src/*.css` | Controls, wordmark and responsive styling |
| `assets/full`, `assets/preview` | Matching WebP pairs numbered 01 through 35 |
| `tools/build.py` | Deterministic ZIP, script assembly and checksums |

Run `python3 tools/build.py` from the repository root. Edit source files under `src/`. The build overwrites the contents of `dist/` that it generates.

## How the album works

The ZIP uses stored entries and fixed timestamps. Each scene has two byte ranges in the generated script. The importer checks the complete ZIP length and SHA-256 digest before reading any image. It then saves and reads back one image at a time. The selection record is written last. This avoids starting rotation on an incomplete first import.

The digest detects mixed releases or damaged downloads. It cannot authenticate a script and ZIP obtained together from an untrusted source.

The main page begins with a small embedded preview. After import it reads one full-size wallpaper, keeps the previous image during transitions and releases it afterwards. The gallery loads previews on demand. A results page reads only its own small preview. Changing a wallpaper resets the selection timestamp shared by the tabs.

## Run browser tests

With Node.js 20 or later and npm installed, run the following from the repository root.

```sh
python3 tools/build.py
npm install --no-save --package-lock=false playwright@1.56.1
npx playwright install webkit chromium
node tests/browser.cjs
ENGINE=chromium node tests/browser.cjs
```

The test intercepts all page requests and serves local HTML fixtures. It emulates asynchronous userscript storage with IndexedDB in a temporary browser context. It covers an invalid ZIP, the full album import, 35 previews, keyboard navigation while typing, manual selection, reload, narrow windows, results styling, scrolling and hourly wraparound. It does not exercise the Safari extension's permission prompts or a signed-in Google session.

To refresh the README images, run `SCREENSHOTS=1 ENGINE=chromium node tests/browser.cjs`. Inspect the four JPEGs in `docs/` before committing them. Never use a screenshot containing real accounts, browser tabs or search history.

## Manual Safari check

1. Install the two output files as described in the [README](../README.md#installation).
2. Open a new tab, type immediately, and confirm the search field accepts text.
3. Shift-click the geometric Google wordmark, select a night scene, and confirm the selection survives a reload.
4. Submit a test search and scroll. Confirm the results remain legible under the pinned header.
5. Turn off the script and reload. Verify the default page returns.
