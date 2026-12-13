# Droplet

Convert videos to MP4, extract MP3 audio, or keep the original on your Mac.

[Visit Droplet](https://leolunelove.github.io/Droplet/) · [Download for Mac](https://leolunelove.github.io/Droplet/downloads/Droplet-1.0.3-arm64.zip)

![Droplet for Mac with a sample video demo](docs/droplet.png)

## Mac preview

Droplet 1.0.3 (build 4) requires Apple silicon and macOS 14 or later. Unzip the download and drag Droplet into Applications. This preview is locally signed. Apple has not notarized it, so macOS may prevent it from opening.

Drop videos or folders into the app to convert them locally. To work with one of your uploads, copy its video link and press ⌘V. Confirm to open the upload in Studio, download your video there and bring the file back to Droplet. Only process media you have permission to use.

The [release manifest](downloads/release.json) lists the ZIP size and SHA-256. The app uses an independent FFmpeg executable. See [build details](downloads/FFmpeg-build.txt), [source and acknowledgements](downloads/Acknowledgements.txt) and [license](downloads/FFmpeg-GPLv3.txt).

## Website

GitHub Pages serves the static website from the repository root on main. The sample export is simulated. Link parsing happens on your device. No video is sent to this site.

Run these commands from the repository root to check the website and serve it locally.

```sh
node --check app.js
node scripts/check.mjs
python3 -m http.server 4873 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:4873/).
