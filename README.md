# Vice Phone

A self-contained Android app that recreates the in-game phone from a modern
open-world game: a neon-soaked home screen with circular app icons, a
Reminders widget, and fourteen working mini-apps — messaging, rides, banking,
fitness, social, news, weather, and more — all driven by a simulated on-device
game-data feed.

![Home screen on the emulator](docs/home.jpg)

## Features

- **Home screen** with Reminders card, wanted stars, circular in-game tiles
  (red-dot unread indicators, selected-app name pill), and a live data widget
- **WhatUp** — messaging with Suggested/Messages sections, typing indicator,
  and simulated replies
- **Scooter Bros** — vehicle delivery priced by distance and damage, with a
  live arrival countdown
- **RydeMe** — ride hailing: pick a destination, driver and car are assigned,
  fare charged to your account
- **Contacts** — saved contacts with an in-app call screen and timer
- **Camera / Gallery** — capture photos (photo/selfie/video modes) into a
  browsable gallery; share, delete, or post to the feed
- **Snapmatic** — social feed with stories row, likes, comments, and share
- **BuckMe** — checking account, story-locked savings, ATM deposit/withdraw,
  and transaction history (purple "b" branding, as in-game)
- **Fitness** — strength / cardio / focus rings, workout sessions that advance
  the clock and raise stats, plus body & nutrition
- **News** — local headlines in light cards, with full article view
- **Weather** — blue-sky weather screen: current conditions, hourly chips,
  2-day forecast, and sunset time
- **Real Estate** — buyable garages across the map with capacity tracking
- **WAiNK** — vehicle scanner reporting type, value, plate, alarm, and tracker
- **Settings** — wallpapers (including the default pastel-arcs and starry-night
  looks), ringtones with audio preview, toggles, and data tools

## Simulated game data ("Link" feed)

There is no public API for the game, so all data is simulated locally and
stored on-device. Tapping **Sync now** advances the world clock, drifts the
weather/cash/stats, and can pull in fresh headlines.

Settings → **Export JSON** shows the exact state shape, and **Import JSON**
lets you paste a compatible state (for example from a save parser or a future
companion feed) — missing fields fall back to defaults.

## Privacy

Fully offline. The only permission requested is `VIBRATE` (haptics). No
network access and no device data is read; state lives in the app's private
storage.

## Build

Prerequisites:

- JDK 17
- Android SDK with `platforms;android-34` and `build-tools;34.0.0`

`build-apk.sh` assumes a rootless toolchain layout under a single build
directory in your home folder (a JDK 17 tree plus an Android SDK containing
platform 34 and build-tools 34.0.0). Adjust `SDK` / `JAVA_HOME` in the script
if your layout differs, then:

```bash
./build-apk.sh            # produces ~/VicePhone.apk (signed, zipaligned)
adb install -r ~/VicePhone.apk
```

Minimum Android 8.0 (API 26), target Android 14 (API 34).

## Emulator

`run-emulator.sh` manages a local Pixel-class AVD (Android 14, Google APIs
x86_64, KVM-accelerated):

```bash
./run-emulator.sh start            # GUI window (or: start --headless)
./run-emulator.sh rebuild-install  # build + install + launch
./run-emulator.sh launch           # (re)launch the app
./run-emulator.sh shot             # pull a PNG screenshot
./run-emulator.sh log              # crash / back-navigation logcat
./run-emulator.sh stop
```

## Architecture

- `java/com/vicephone/app/MainActivity.java` — thin native shell: hardened
  local WebView (no external navigation), system-bar hiding, a small
  JavaScript bridge (persistence, haptics, share sheet, toasts), and
  predictive-back handling (`OnBackInvokedCallback` on API 33+)
- `assets/www/` — the entire phone UI in vanilla HTML/CSS/JS (no framework,
  no dependencies): icons, seed data, state, shell/router, and one module
  per app group
- `assets/www/appicons/` — circular in-game-style app tiles
- Build is plain `aapt2` + `javac` + `d8` + `zipalign` + `apksigner` — no
  Gradle, no network fetches

## Testing

Verified on an API 34 emulator: cold launch, home-screen rendering, opening
apps (e.g. banking), hardware Back returning to the phone home screen, and a
second Back at home exiting cleanly — with zero fatal exceptions in logcat.

## Disclaimer

Fan-made concept project built for learning and experimentation. Not
affiliated with, or endorsed by, any game studio or publisher.
