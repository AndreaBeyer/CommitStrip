# CommitStrip Reader

<img src="assets/icon.png" width="96" alt="CommitStrip Reader icon">

An unofficial, free React Native / Expo reader for [CommitStrip](https://www.commitstrip.com/en/), the webcomic about developers. Discover a new random comic with one tap.

[Lire en français](README.fr.md)

## Download

**[Download the Android APK (ARM64)](https://github.com/AndreaBeyer/CommitStrip/releases/latest)**

- Tested on Samsung Galaxy Z Fold7 (Android, arm64-v8a).
- Internet connection required; the APK runs independently of a development server.
- No account, advertisements, analytics, or in-app purchases.

## Features

- A large **Random strip** button at the bottom, with no immediate repetition.
- French and English comics, responsive phone and tablet layout, system light/dark theme.
- Original images loaded directly from CommitStrip, with attribution and a link to each original publication.
- A share icon opens the Android share menu with the current comic’s original link.
- Handles loading and connection errors, with retry.

## Developer setup

```sh
npm ci
npm test
npm run check
npm start
```

Build a standalone Android APK (arm64-v8a) with Android SDK and Java installed: `npm run build:apk:local`. The output is `dist/commitstrip-reader-arm64.apk`. A dedicated local signing key is stored outside the repository.

## Credits and independence

This is an unofficial, non-commercial reader, not affiliated with CommitStrip or its authors. All comics and their signatures belong to CommitStrip; none are bundled in the source or APK. Read their [usage terms](https://www.commitstrip.com/en/about/). The reader uses the site's public WordPress API; the availability of the archive depends on the original website.
