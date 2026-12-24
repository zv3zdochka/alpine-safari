<div align="center">

# Alpine

**35 illustrated landscapes for Google Search in Safari.**

A new view every hour. The same landscape follows you from the search box to your results.

[**Get Alpine**](https://github.com/zv3zdochka/alpine-safari/releases/latest) &nbsp; · &nbsp; [Installation](#installation) &nbsp; · &nbsp; [Controls](#controls) &nbsp; · &nbsp; [Build from source](#build-from-source)

</div>

![Geometric Google wordmark and a glass search field over First Lift, a pink mountain sunrise and a red cable car](docs/first-lift.jpg)

<sub>Wordmark concept by [Francesco Vittorioso](https://icanbecreative.com/article/google-logo-redesign-concept) · [Artwork credits](#artwork-and-license)</sub>

| **06 &nbsp; Northern Lights** | **The wallpaper picker** |
|:---:|:---:|
| [![Aurora over a lake at night](docs/aurora.jpg)](docs/aurora.jpg) | [![Gallery of numbered landscape thumbnails](docs/gallery.jpg)](docs/gallery.jpg) |

## From the first tab to the last result

Alpine runs on `www.google.com` through the Userscripts extension for Safari on macOS. Your search box stays connected to Google, including suggestions, account switching, voice input and Lens wherever Google offers them.

- **35 original scenes.** Two collections of 15 and 20 illustrations, from the Swiss Alps to the Pacific coast. Each has a custom crop position for narrow windows.
- **A quiet home page.** The search field sits over a 6016 × 3384 WebP. The script starts reading the selected scene while the page loads. You can type before the image finishes decoding.
- **Readable results.** A soft 380 × 212 preview carries the colors into the results page. The background adapts to Google's light or dark theme. The header returns to its regular background when you scroll.
- **Local storage.** Import the album once. The script makes no wallpaper requests and includes no analytics.

[![Dark results page with a softly blurred aurora behind example photography results](docs/results.jpg)](docs/results.jpg)

<sub>These screenshots show the release script running on local, English-language test pages in Chromium. The results are sample text. Live Google layouts, account controls and available features vary.</sub>

## Installation

You need Safari on macOS and the [Userscripts extension](https://github.com/quoid/userscripts). No build tools or local server are required.

1. **Download both files from the same [release](https://github.com/zv3zdochka/alpine-safari/releases/latest).** Keep the album zipped. If Safari expands it automatically, use **Download Linked File As…** or turn off **Open “safe” files after downloading** temporarily. Recompressing the folder changes its checksum.

   | File | Purpose |
   | --- | --- |
   | [Alpine.user.js](https://github.com/zv3zdochka/alpine-safari/releases/latest/download/Alpine.user.js) | The script you install |
   | [Alpine-35.zip](https://github.com/zv3zdochka/alpine-safari/releases/latest/download/Alpine-35.zip) | All 35 backgrounds and previews, about 40 MiB |

2. **Enable Userscripts** in Safari → Settings → Extensions. Open the Userscripts app, locate its script folder and copy `Alpine.user.js` into that folder. Open the extension's toolbar menu once so it refreshes its index. Check that Alpine is enabled.
3. **Visit [www.google.com](https://www.google.com/)** and allow Userscripts to run on this site. Reload the page. A small preview and an **Import Alpine-35.zip** button should appear.
4. **Click Import Alpine-35.zip** and select the downloaded ZIP. Keep the tab open while the script verifies and saves the images. The button disappears when the album is ready. Shift-click the geometric Google wordmark to open the gallery.

> **Use Alpine for every new tab**<br>
> In Safari → Settings → General, set **Homepage** to `https://www.google.com/`. Choose **Homepage** for **New tabs open with**. You can make the same choice for new windows. Safari still needs a connection to Google to load the page.

## Controls

| Action | Result |
| --- | --- |
| Click the Google wordmark | Next landscape |
| Shift-click the Google wordmark | Open the gallery |
| ← or → with an empty search box | Previous or next landscape |
| Click a thumbnail | Select a landscape and restart the hour |
| Esc | Close the gallery |

The home page checks the shared selection every minute and when a tab becomes visible. Results use the scene selected at page load. When you type a query, the arrow keys keep moving the cursor normally.

## Privacy and permissions

The extension needs site access to change the appearance of Google Search. Alpine uses `GM.getValue` and `GM.setValue` to store the album, previews, selected index and rotation timestamp. It does not save your searches or send them to a separate service. Your searches, account activity, images and microphone use remain subject to Google's own services and settings.

Alpine runs only in the top frame. It styles the home page and search results on `www.google.com`. It does not follow you to sites you open from the results. Review any userscript before granting site access.

<details>
<summary><strong>Troubleshooting and removal</strong></summary>

- **No Alpine button.** Confirm the address is `www.google.com`, finish any consent prompt, open the Userscripts toolbar menu and reload. Disable older scripts that also change the Google home page.
- **Album rejected.** Use the exact `Alpine-35.zip` from the same release as the script. GitHub's automatic source archive contains the project files and has a different checksum.
- **Import interrupted.** Retry the import in one tab. Allow space for the encoded images in extension storage. The script checks each write before enabling rotation.
- **Layout changed.** Google experiments with its markup. Disable Alpine in Userscripts and reload to restore the normal page. If you report a problem, include Safari and Userscripts versions and redact account information.
- **Remove Alpine.** Disable or remove this script in Userscripts and restore your previous homepage preferences. Extension data may remain. Avoid clearing all extension storage if you use other scripts.

</details>

## Build from source

Use Python 3.9 or later. The build uses only the standard library.

```sh
git clone https://github.com/zv3zdochka/alpine-safari.git
cd alpine-safari
python3 tools/build.py
(cd dist && shasum -a 256 -c SHA256SUMS)
```

The build produces a matched userscript and ZIP in `dist/`. The script contains the expected SHA-256 digest and byte ranges of the uncompressed images. Rebuild both files together after changing the album. See [the development guide](docs/development.md) for the source map and browser tests.

## Artwork and license

The landscapes were generated with OpenAI ImageGen and upscaled with Real-ESRGAN. The 6K dimensions refer to the distributed files.

**Wordmark credit.** The [SVG](src/google-kandinsky.svg) recreates the Kandinsky-inspired Google concept by **Francesco Vittorioso** from his [Logos — Painter’s Graphic Designer series](https://www.behance.net/gallery/27407069/Logos-Painters-Graphic-Designer). We used the image published online by [icanbecreative](https://icanbecreative.com/article/google-logo-redesign-concept) as the reference. This is an unofficial interpretation of the Google wordmark. The underlying design and Google trademarks are excluded from the project’s Apache 2.0 license.

[Apache License 2.0](LICENSE) · [Notices](NOTICE)

Alpine is provided **as is**, without warranties, to the extent allowed by applicable law. You are responsible for deciding whether to install, use or redistribute it. Sections 7 and 8 of the license set out the warranty disclaimer and limits on liability. No support, continued compatibility or ongoing maintenance is guaranteed.

Alpine is independent of Google, Apple and the Userscripts project. All third-party trademarks belong to their respective owners.
