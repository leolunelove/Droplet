# Droplet

Save a video as an MP4 or just the audio as an MP3 on your Mac.

[Visit Droplet](https://leolunelove.github.io/Droplet/) · [Download for Mac](https://leolunelove.github.io/Droplet/#download)

![Droplet for Mac with a sample video demo](docs/droplet.png)

[Watch the redesign](docs/Droplet-1.2.0-1920x1080-60fps.mp4) · [Portrait version](docs/Droplet-1.2.0-1080x1920-60fps.mp4) · [App preview](docs/Droplet-Motion.mp4)

## Droplet 1.2.0

Build 8 requires Apple silicon and macOS 14 or later. Unzip the download and drag Droplet into Applications. This preview is locally signed. Apple has not notarized it, so macOS may prevent it from opening.

### One window

1. Copy a public video link and press ⌘V in Droplet. The title and thumbnail appear when available.
2. Choose Video for an MP4 or Audio for an MP3. Check the folder at the bottom left. Droplet remembers your choice.
3. Click Save or press Return. When the file is ready, click Show in Finder.

Choose files converts videos or folders already on your Mac. Select Original to keep an unchanged copy. Existing files are never replaced.

### Quick Save

Turn on **Quick Save in Menu Bar** from the gear menu. Copy a link, click the menu bar arrow and choose video or audio. Saving starts immediately in the folder shown. The main window can stay closed while Droplet is running.

### Privacy

Only save media where the service and rights holder allow it. Droplet requests the title and thumbnail from the video service when you paste a link into the app. It uses no accounts or browser cookies. The website hands off a video ID and format only when you click Open Droplet. You confirm the save in the app.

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
