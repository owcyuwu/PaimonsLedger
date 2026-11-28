<div align="center">

<p align="center">
  <img src="./docs/screenshots/icon.png" alt="Paimon's Ledger Icon" width="104" height="104" />
</p>

# ✦ Paimon's Ledger ✦

### Modern Wish Tracker, Pity Engine & Primogem Calculator for Genshin Impact

[![Release](https://img.shields.io/badge/Release-v1.0.0-ffd166?style=for-the-badge&logo=github&labelColor=111827)](../../releases/latest)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Android-60a5fa?style=for-the-badge&logo=windows&labelColor=111827)](../../releases/latest)
[![Genshin Impact](https://img.shields.io/badge/Genshin%20Impact-v5.X--v7.X%20Ready-a78bfa?style=for-the-badge&logo=sparkles&labelColor=111827)](https://genshin.hoyoverse.com)
[![Offline First](https://img.shields.io/badge/Storage-100%25%20Offline--First-34d399?style=for-the-badge&logo=sqlite&labelColor=111827)](#-privacy--offline-storage)
[![License](https://img.shields.io/badge/License-MIT-f43f5e?style=for-the-badge&labelColor=111827)](LICENSE)

<br />

### 📦 Download Latest Official Binaries (v1.0.0)

| Platform | Download Link | Format | Highlights |
| :--- | :--- | :--- | :--- |
| **🪟 Windows Setup** | [**Download Installer (.exe)**](../../releases/latest) | NSIS 64-bit | Setup wizard, Start Menu/Desktop shortcuts, auto-persistence |
| **🪟 Windows Portable** | [**Download Portable (.exe)**](../../releases/latest) | Standalone Binary | Zero installation, runs immediately from any folder |
| **📱 Android Mobile** | [**Download APK (.apk)**](../../releases/latest) | Native APK | Android 7.0+, mobile-tuned navigation, works 100% offline |

<br />

*100% Offline-First • Zero Telemetry • Soft Pity Math • Monte Carlo Simulator • In-Place Updates*

---

</div>

<br />

## 📸 Real In-App Interface

Captured directly from the running application:

### 🌟 1. Banner Pity & Live Wishes
Real-time banner tracking (Character, Weapon, Standard, Chronicled) with exact binomial soft-pity odds, guarantee indicators, countdown timers, and character splash framing.

<div align="center">
  <img src="./docs/screenshots/dashboard.png" alt="Paimon's Ledger Banner Pity Dashboard" width="100%" />
</div>

<br />

### 🎲 2. 5,000-Trial Monte Carlo Wish & Constellation Simulator
Simulate custom wish budgets or 1-click sync your stash and pity. Computes separate probabilities for Character Constellations (C0–C6) and Signature Weapons (R1–R5) with interactive session pull logs.

<div align="center">
  <img src="./docs/screenshots/wish-simulator.png" alt="5,000-Trial Monte Carlo Wish Simulator" width="100%" />
</div>

<br />

### 💎 3. Primogem Ledger & Direct Day Editing
Track your daily earnings, auto-attribute income differences across sources (Commissions, Welkin, Abyss, Events), and directly click past days to edit primo counts.

<div align="center">
  <img src="./docs/screenshots/primogem-tracker.png" alt="Primogem Ledger and Income Breakdown" width="100%" />
</div>

<br />

### 📜 4. 5★ Wish History Breakdown
Visual catalog of all 5★ character and weapon pulls with exact pity counts, 50/50 win/loss metrics, and historical averages.

<div align="center">
  <img src="./docs/screenshots/wish-history.png" alt="5-Star Wish History and Statistics" width="100%" />
</div>

<br />

### 📥 5. Native Wish Extractor & Multi-Format Exporter
Import gacha history using our self-contained PowerShell script or 1-click Windows auto-detection. Export native JSON backups, universal UIGF v4.0, or Excel CSVs.

<div align="center">
  <img src="./docs/screenshots/wish-import.png" alt="Wish Import and Migration Tool" width="100%" />
</div>

<br />

### 📱 6. Mobile Native Experience (Android)
Ergonomic touch controls, mobile thumb bottom navigation, and full offline persistence for Android phones and foldables.

<div align="center">
  <img src="./docs/screenshots/mobile-view.png" alt="Android Mobile Interface" width="100%" />
</div>

---

## ✨ Key Features

- **🎲 5,000-Trial Monte Carlo Wish Simulator**:
  - Enter any wish budget (or 1-click sync your actual stash and current pity).
  - Simulates exact pull trajectories and displays **separate odds & costs** for Character Constellations (**C0–C6**) and Signature Weapons (**R1–R5**).
  - Includes an interactive pull session roll log showing every 5★ drop and 50/50 / Fate Point outcome.
- **🌌 Refined Celestial Obsidian UI**:
  - Dark-mode interface with centered character splash art, balanced typography, and responsive scaling.
  - Zero text truncation on long weapon and character names (e.g. *Splendor of Tranquil Waters*).
- **📅 Direct Daily Primogem Count Editor**:
  - Click any day in the 14-day income chart or recent list to adjust primogem counts directly.
  - Quick adjustment chips (`+60 Daily`, `+90 Welkin`, `+150 Both`, `+160 Wish`), multi-source attribution, and optional wallet balance sync.
- **🔄 Dynamic Incremental Wish Sync (Zero Data Loss)**:
  - Hoyoverse deletes wish records after 6 months; Paimon's Ledger preserves your full lifetime history permanently.
  - Only imports new pulls made since last sync, with dual-layer deduplication and unbroken pity recalculation.
- **📤 Native Importer & Multi-Format Exporter**:
  - 1-click Windows game cache auto-detect and zero-dependency local PowerShell extraction.
  - Export to Native JSON, Universal UIGF v4.0 standard, Excel CSV (UTF-8 BOM), and Google Sheets TSV.
- **📊 Spreadsheet Paste Hub**:
  - Copy rows directly from Excel or Google Sheets (<kbd>Ctrl</kbd> + <kbd>C</kbd>) and paste into the app with automatic delimiter and column detection.
- **🚀 Built-in App Update Center**:
  - Automated check on launch and on-demand check with platform-tailored downloads and 100% in-place data safety.

---

## 🚀 Installation & Updating

### 🪟 Windows Desktop
1. Download **`Paimons-Ledger-Setup-1.0.0.exe`** (or **`Paimons-Ledger-Portable.exe`**) from [**Releases**](../../releases/latest).
2. Run the installer or open the portable executable.
> *Note:* If Windows SmartScreen appears, click **More info** ➔ **Run anyway**. The app is open-source, safe, and telemetry-free.

### 📱 Android Mobile
1. Download **`Paimons-Ledger-v1.0.0-Android.apk`** from [**Releases**](../../releases/latest).
2. Tap the APK to install or update (enable "Install unknown apps" if prompted).

### 🔄 Updating Previous Versions
- **Windows Setup**: Run the new setup installer—it automatically detects and updates your app in-place without touching saved data.
- **Windows Portable**: Replace the executable. Data is safely stored in `%APPDATA%\PaimonsLedger`.
- **Android**: Tap the new APK and choose **Update**. Your existing data remains completely intact.

---

## ⌨️ Desktop Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>1</kbd> – <kbd>5</kbd> | Switch Tabs: **1** Banners · **2** History · **3** Primogems · **4** Import · **5** Wish Simulator |
| <kbd>Ctrl</kbd> + <kbd>+</kbd> / <kbd>-</kbd> / <kbd>0</kbd> | Zoom In (+5%) / Zoom Out (-5%) / Reset Zoom (100%) |
| <kbd>Ctrl</kbd> + <kbd>E</kbd> | Open Traveler Stash & Primogem Goal modal |
| <kbd>Ctrl</kbd> + <kbd>,</kbd> | Open Display & Scaling Settings |
| <kbd>Esc</kbd> | Close active modal dialog |

---

## 🔒 Privacy & Offline Storage

- **100% Offline-First**: All wish records, pity counts, Primogem logs, and preferences are stored locally on your device.
- **Zero Telemetry**: No background telemetry, tracking scripts, or analytics cookies.
- **Optional Cloud Sync**: Sign in with Google anytime to optionally sync your stash across multiple devices via Firebase.

---

## 🛠️ Technology Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + Vite
- **Desktop**: Electron 35 + electron-builder (NSIS Installer & Portable x64)
- **Mobile**: Android SDK 34 + AndroidX WebKit + Gradle 8.5
- **Simulation**: Monte Carlo binomial CDF probability model (74+ character soft pity, 63+ weapon soft pity, Genshin 5.0+ 1 Fate Point rule)

---

## 📜 Disclaimer & License

*Paimon's Ledger is an unofficial, open-source fan-made companion and is not affiliated with, endorsed, or sponsored by HoYoverse. Genshin Impact and game content are trademarks of HoYoverse.*

Released under the [MIT License](LICENSE).

<div align="center">
  <sub>Made with 💙 for Travelers across Teyvat. May your pulls always be golden!</sub>
</div>
