# Droplet

Convert videos to MP4, extract MP3 audio, or keep a copy of the original on your Mac.

[Open the private website](https://droplet.leolunelove.chatgpt.site/)

![Droplet for Mac with its interactive preview against a golden mountain landscape](docs/droplet.png)

## Website

This repository contains the static landing page, artwork and interactive demo. The demo simulates conversion with a sample clip and never reads or uploads your files. The Mac app works with local files and folders.

The hosted website and macOS download are owner-only. This public repository includes the release manifest for Droplet 1.0.2 (build 3). The application binaries stay private.

## Run locally

Run this command from the repository root. The site needs no package installation or build step.

```sh
python3 -m http.server 4873 --bind 127.0.0.1 --directory dist
```

Open [localhost](http://127.0.0.1:4873/). The demo, format selector and FAQ work in a fresh checkout. The download requires the private release files.

## Check the site

Run these checks with Node.js.

```sh
node --check dist/app.js
node scripts/check.mjs
```

## Verify a private release

With a verified copy of the Apple silicon ZIP, generate both parts and verify the assembled SHA-256 digest.

```sh
python3 scripts/prepare-download.py /path/to/Droplet-1.0.2-arm64.zip --version 1.0.2 --build 3
node scripts/check.mjs --require-download
```

Git ignores the binary parts. The website checks both parts and the complete ZIP before handing it to the browser.
