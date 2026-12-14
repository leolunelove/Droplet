# Droplet

Paste a video link or drop in a file. Save MP4 video or MP3 audio on your Mac.

[Visit Droplet](https://leolunelove.github.io/Droplet/) · [Download for Mac](https://leolunelove.github.io/Droplet/#download)

![Droplet for Mac with a sample video demo](docs/droplet.png)

## Droplet 1.1.1

Paste a link and the buttons move into place as the format picker opens. Start over reverses the transition. Droplet respects Reduce Motion.

Build 6 requires Apple silicon and macOS 14 or later. Unzip the download and drag Droplet into Applications. This preview is locally signed. Apple has not notarized it, so macOS may prevent it from opening.

Copy a supported public video link and press ⌘V in Droplet. Choose MP4 or MP3, click Download and pick a folder. Only download where permitted by the service and the rights holder. Droplet does not sign in or use browser cookies. The website can prefill a video and format in the installed app.

Drop files or folders to convert them locally or keep original copies.

The [release manifest](downloads/release.json) lists the ZIP size and SHA-256. The site assembles the ZIP in your browser and verifies its SHA-256. The app bundles yt-dlp, Deno, FFmpeg and FFprobe. See [build details](downloads/FFmpeg-build.txt), [source and acknowledgements](downloads/Acknowledgements.txt) and [license](downloads/FFmpeg-GPLv3.txt).

## Website

GitHub Pages serves the static website from the repository root on main. The sample export is simulated. Link parsing happens on your device. No video is sent to this site.

Run these commands from the repository root to check the website and serve it locally.

```sh
node --check app.js
node scripts/check.mjs
python3 -m http.server 4873 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:4873/).
