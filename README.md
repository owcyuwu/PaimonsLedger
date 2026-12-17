<div align="center">

<img src="./docs/screenshots/icon.png" alt="Paimon's Ledger" width="128" height="128" />

# Paimon's Ledger

**Wish tracker, pity counter, Primogem ledger and wish simulator for Genshin Impact.**
<br />
Free, open source, and your data stays on your device.

[![Latest release](https://img.shields.io/github/v/release/owcyuwu/PaimonsLedger?style=flat-square&label=release&color=f6c55a&labelColor=151c45)](https://github.com/owcyuwu/PaimonsLedger/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/owcyuwu/PaimonsLedger/total?style=flat-square&color=7fd6ff&labelColor=151c45)](https://github.com/owcyuwu/PaimonsLedger/releases)
[![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20Android-8a63f2?style=flat-square&labelColor=151c45)](#-download)
[![License: MIT](https://img.shields.io/badge/license-MIT-34d399?style=flat-square&labelColor=151c45)](LICENSE)

<br />

<a href="https://github.com/owcyuwu/PaimonsLedger/releases/latest"><img src="https://img.shields.io/badge/Download_for_Windows-f6c55a?style=for-the-badge&logo=windows&logoColor=151c45" alt="Download for Windows" height="44" /></a>
&nbsp;
<a href="https://github.com/owcyuwu/PaimonsLedger/releases/latest"><img src="https://img.shields.io/badge/Download_for_Android-7fd6ff?style=for-the-badge&logo=android&logoColor=151c45" alt="Download for Android" height="44" /></a>

<sub>Free · Windows 10/11 (64-bit) · Android 7.0+</sub>

<br />

[Download options](#-download) · [Features](#-features) · [Importing wishes](#-importing-your-wish-history) · [Privacy](#-privacy) · [FAQ](#-faq) · [Building from source](#-building-from-source)

<img src="./docs/screenshots/dashboard.png" alt="Banner pity dashboard" width="100%" />

</div>

## ✦ What is it?

Paimon's Ledger keeps track of everything gacha-related in Genshin Impact in one place:

- **Where your pity is** on every banner, whether your next 5★ is guaranteed, and how many Primogems you need to reach hard pity.
- **Your full wish history**, kept permanently. The game only shows the last 6 months; the app keeps every wish you've ever imported and only adds new ones on each sync.
- **Your Primogem income**, logged by source, with a daily chart and progress toward your next target.
- **Your odds** of getting the character or weapon you want, simulated from your real pity and stash.

It runs as a desktop app on Windows and as a native app on Android. No account is needed.

## 📦 Download

Grab the latest version from the [**Releases page**](https://github.com/owcyuwu/PaimonsLedger/releases/latest):

| Platform | File | Notes |
| :--- | :--- | :--- |
| **Windows (installer)** — recommended | `Paimons-Ledger-Setup-<version>.exe` | 64-bit. Adds Start menu and desktop shortcuts, updates in place. |
| **Windows (portable)** | `Paimons-Ledger-Portable.exe` | Single file, no install needed. |
| **Android** | `Paimons-Ledger-v<version>-Android.apk` | Android 7.0 or newer. |

**Windows:** the app isn't code-signed yet, so SmartScreen may warn you the first time. Click **More info → Run anyway**.
**Android:** allow your browser or file manager to *install unknown apps* when prompted, then tap the APK.

### Updating

The app checks for new releases on launch and shows you the right download for your device. Your data is never touched by an update:

- **Installer:** run the new setup file; it updates the existing install.
- **Portable:** replace the `.exe`. Data lives in `%APPDATA%\PaimonsLedger`, not next to the executable.
- **Android:** install the new APK over the old one and choose **Update**.

## ✨ Features

### 🎯 Banner pity tracking
- Character Event, Weapon Event, Standard and Chronicled Wish banners, each with its own 5★ and 4★ pity.
- 50/50 and guarantee status, Epitomized Path Fate Points, soft-pity odds and pulls left to soft and hard pity.
- The banners currently running in-game, with a live countdown that rolls over to the next phase automatically.

### 📜 5★ history
- Every 5★ you've pulled, with the pity it took and whether you won or lost the 50/50.
- Average pity and 50/50 win rate per banner.

<img src="./docs/screenshots/wish-history.png" alt="5-star history" width="100%" />

### 💎 Primogem ledger
- Log income by source (dailies, Welkin, Abyss, events and more) or let the app split the difference when you update your total.
- Click any day in the 14-day chart to correct its count; quick buttons for common amounts (`+60`, `+90`, `+150`, `+160`).
- Set a target and see how many wishes you have and how far away you are.
- Paste rows straight from Excel or Google Sheets; the app figures out the columns.

<img src="./docs/screenshots/primogem-tracker.png" alt="Primogem ledger" width="100%" />

### 🎲 Wish simulator
- Runs 5,000 simulated wish sessions using your current pity, guarantee and stash (or any budget you enter).
- Shows your chances for each constellation (C0–C6) and refinement of the signature weapon (R1–R5), plus the expected cost.
- Models soft pity, the 50/50, Capturing Radiance and the 1-point Epitomized Path.
- A step-by-step roll log shows every 5★ from a sample session.

<img src="./docs/screenshots/wish-simulator.png" alt="Wish simulator" width="100%" />

### 📥 Import & export
- **Import:** on Windows, 1-click auto-detect, a PowerShell helper script or a pasted Wish History link. On any device: a backup file (native, UIGF 4.0 / 3.0 / 2.0, or a plain JSON array) or manual entry.
- **Export:** native backup (`.json`), UIGF 4.0 (`.json`) for other trackers, CSV for Excel, or copy-to-clipboard for Google Sheets.
- Re-imports only add wishes you don't already have, and pity is recalculated across your whole history.

<img src="./docs/screenshots/wish-import.png" alt="Wish import and export" width="100%" />

### 📱 Built for both desktop and phone
- Bottom navigation and touch-sized controls on Android; keyboard shortcuts and zoom on Windows.
- Optional Google sign-in syncs your data between devices.

<div align="center">
  <img src="./docs/screenshots/mobile-view.png" alt="Android app" width="320" />
</div>

## 📥 Importing your wish history

Wish link import is part of the **Windows app**. The game keeps a temporary **Wish History link** on your PC after you open Wish History in-game. The app uses that link to download your wishes from HoYoverse's servers.

**On Windows (easiest)**
1. Open Genshin Impact and open **Wish → History**. Leave it open for a few seconds.
2. In Paimon's Ledger go to **Import** and click **1-Click Auto-Detect from Game**.

**Using the PowerShell helper** (if auto-detect doesn't find the link, or you're on a PC without the app)
1. Open Wish History in-game as above.
2. In the **Import** tab, copy the PowerShell command (or download `get-wish-url.ps1`) and run it in PowerShell. It copies the link to your clipboard.
3. Paste the link into the app and press **Import**.

The script works with both the Global and China clients. It only *reads* the game's log and web cache files; it never touches the game process or its memory. You can read the full script in [`scripts/get-wish-url.ps1`](scripts/get-wish-url.ps1).

**On Android:** automatic wish import isn't available on Android yet. For your full history, import on your PC with the Windows app, export a backup (**Import → Wish Exporter & Backup**), and open it on your phone with **Import Backup File**. A UIGF file from another tracker works too. You can also add wishes yourself with **Manual Entry**.

> The link expires after about 24 hours. Import again whenever you want to catch up; nothing is ever duplicated.

## ⌨️ Keyboard shortcuts (Windows)

| Shortcut | Action |
| :--- | :--- |
| <kbd>1</kbd> – <kbd>5</kbd> | Banners · 5★ History · Primogems · Import · Simulator |
| <kbd>Ctrl</kbd> + <kbd>+</kbd> / <kbd>-</kbd> / <kbd>0</kbd> | Zoom in / out / reset |
| <kbd>Ctrl</kbd> + <kbd>E</kbd> | Edit stash and Primogem goal |
| <kbd>Ctrl</kbd> + <kbd>,</kbd> | Display settings |
| <kbd>Esc</kbd> | Close the open dialog |

## 🔒 Privacy

- **Your data stays on your device.** Wishes, Primogem logs and settings are stored locally (on Windows in `%APPDATA%\PaimonsLedger`).
- **No analytics or tracking** of any kind.
- **Cloud sync is opt-in.** Only if you sign in with Google is your data copied to Firebase, so it can sync between your devices.

The app goes online only for these things:

| Request | Why |
| :--- | :--- |
| HoYoverse's wish history API | Downloading your wishes when you import with a Wish History link (Windows app). |
| GitHub Releases API | Checking for app updates. |
| GitHub (`raw.githubusercontent.com`) | Downloading the latest banner schedule, at most every 30 minutes. |
| Genshin Impact Fandom wiki | Loading character and weapon artwork for banners. |
| Google Fonts | Loading the app's fonts. |
| Firebase (Google) | Sign-in and cloud sync, only if you use them. |

## ❓ FAQ

**Can I get banned for using this?**
The app doesn't modify the game, inject anything, or read game memory. It uses the same Wish History link the game opens in its own browser, the same way other well-known wish trackers do.

**Will I lose my data if I uninstall or update?**
Updating never touches your data. To be safe before uninstalling or switching devices, use **Import → Export → Native backup**.

**Can I bring my history from another tracker?**
Yes, if it can export UIGF (most can). Use **Import → Import backup file**.

**The pity looks wrong.**
Pity is calculated from the wishes the app knows about. If your first import was more than 6 months after you started pulling, older wishes are missing from HoYoverse's history. Import an older backup or UIGF file to fill the gap.

## 🛠️ Building from source

Requirements: [Node.js 22](https://nodejs.org/). For the Android build, also JDK 17 and the Android SDK.

```bash
git clone https://github.com/owcyuwu/PaimonsLedger.git
```

```bash
cd PaimonsLedger && npm install --legacy-peer-deps
```

```bash
npm run dev
```

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Starts the app in your browser at `http://localhost:3000` |
| `npm run build` | Regenerates the icons and builds the web app into `dist/` |
| `npm run dist:exe` | Builds the Windows installer and portable `.exe` into `dist-electron/` (run on Windows) |
| `npm run build:android` | Builds the web app and copies it into the Android project; then run `./gradlew assembleRelease` in `android/` |
| `npm run lint` | Type-checks the project |

The app icon is drawn in code in [`scripts/generate-icon.js`](scripts/generate-icon.js), which writes every Windows, web and Android icon size. Edit it there rather than replacing the PNGs.

### Updating banners

The banner schedule lives in [`src/data/banners.json`](src/data/banners.json). Installed apps download the latest copy of that file from the `main` branch, so **adding a new phase only needs an edit to that file, not a new release**. Apps pick it up within 30 minutes, or straight away with **Sync Banners**. The copy bundled with each release is used when the device is offline.

To add a phase, copy an existing entry and change it:

- `startDate` / `endDate` in UTC ISO format, for example `2026-12-16T03:00:00Z`.
- `element` is one of `pyro`, `hydro`, `anemo`, `electro`, `dendro`, `cryo`, `geo`. `weaponType` is one of `Sword`, `Claymore`, `Polearm`, `Bow`, `Catalyst`.
- Spell names exactly as the Genshin Impact wiki does. If no art is added, the app loads it from the wiki by name.
- For the best look, add art to [`public/banners/`](public/banners) named after the character or weapon: `anastasya_splash.png` (a transparent full-body cutout, such as the wiki's `<Name>_Portrait.png`) and `anastasya_icon.png` / `silverdawn_icon.png` (256×256 icons). Installed apps load new art from the repo too, so this also doesn't need a release.

Entries with missing or invalid fields are skipped rather than breaking the app, and an entry with the same `version` and `phase` as a bundled one replaces it.

### Releases

[`.github/workflows/build-exe.yml`](.github/workflows/build-exe.yml) builds Windows and Android on every push to `main`. To publish a release, bump `version` in `package.json`, update [`RELEASE_NOTES.md`](RELEASE_NOTES.md), and push a tag such as `v1.0.1` (or run the workflow manually from the Actions tab).

**Tech stack:** React 19, TypeScript, Tailwind CSS 4 and Vite; Electron for Windows; a native Android WebView shell; optional Firebase for sync.

## 🤝 Contributing

Bug reports and ideas are welcome in [Issues](https://github.com/owcyuwu/PaimonsLedger/issues). For code changes, open a pull request and run `npm run lint` before submitting.

## 📜 License & disclaimer

Released under the [MIT License](LICENSE).

Paimon's Ledger is an unofficial fan project and is not affiliated with or endorsed by HoYoverse. Genshin Impact, its characters and its artwork are trademarks and copyrights of HoYoverse.

<div align="center">
  <sub>Made for Travelers across Teyvat. May your pulls be golden ✦</sub>
</div>
