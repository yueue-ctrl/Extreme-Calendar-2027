# Life Asterisk

[简体中文](README.zh-CN.md)

Life Asterisk is a Mac desktop companion that turns the time you’ve lived into a field of stars. It starts with your birthday. Each stage of your life adds a new asterisk shape, building a personal pattern that grows with you.

Move between years, months, days, hours, minutes, and seconds. Look back at a chapter, find where you are now, or leave it quietly on your desktop. Native frosted glass, gently breathing stars, and everything saved on your Mac. No account or internet connection needed.

[**Download for Mac · Apple Silicon**](https://github.com/yueue-ctrl/Extreme-Calendar-2027/releases/download/v0.1.0/Life-Asterisk-macOS-AppleSilicon.zip) | [Install](#install) | [Run locally](#run-locally) | [Features](#features) | [Compatibility & limits](#compatibility--limits) | [中文完整使用指南](README.zh-CN.md)

![Life Asterisk in Dark Mode](docs/screenshots/timeline-dark.png)

## Install

**[Download Life Asterisk v0.1.0 for Mac · Apple Silicon](https://github.com/yueue-ctrl/Extreme-Calendar-2027/releases/download/v0.1.0/Life-Asterisk-macOS-AppleSilicon.zip)**

Requires an M-series Mac running macOS 13 or later. [Release notes and assets](https://github.com/yueue-ctrl/Extreme-Calendar-2027/releases/tag/v0.1.0). No Intel or Windows package is available. GitHub’s **Code → Download ZIP** gives you source code, not the app.

After downloading `Life-Asterisk-macOS-AppleSilicon.zip`:

1. Unzip it and move **Life Asterisk.app** into **Applications**.
2. Open the app. Look for the asterisk in the menu bar; there is no Dock icon.
3. Choose **Show Life Asterisk** to bring the window forward.

For updates, choose **Quit Life Asterisk**, replace the entire `.app`, and reopen it. Do not launch the executable inside the app bundle. This early build is ad-hoc signed and **not notarized by Apple**. Downloading is normally allowed, but macOS may block the first launch. If the warning is only about an unidentified developer / missing notarization and you trust this download, try opening once, then go to **System Settings → Privacy & Security → Open Anyway**. You may need administrator authentication. A malware warning or managed-device policy is different; do not disable system security. [Apple’s official guidance](https://support.apple.com/en-us/102445).

You can also build the app yourself below.

## Run locally

On an Apple Silicon Mac, install Xcode Command Line Tools (`xcode-select --install`), then:

```bash
git clone https://github.com/yueue-ctrl/Extreme-Calendar-2027.git
cd Extreme-Calendar-2027
bash macos/build.sh
open "build/Life Asterisk.app"
```

No npm dependencies or web server are needed. The app is created at `build/Life Asterisk.app`. To create a ZIP:

```bash
ditto -c -k --sequesterRsrc --keepParent \
  "build/Life Asterisk.app" "build/Life-Asterisk-macOS.zip"
```

Build output is excluded from Git; published installation ZIPs are attached to GitHub Releases.

## Features

### Your life, at different scales

**Unit** changes the time represented by each cell, from one year down to one second. **Cell** changes its physical size, with 48px as the default. Scroll to explore; changing units keeps the present in view.

A filled cell takes the shape of its life stage. A solid dot marks the present, and muted dots continue toward your planned future dates. Each line breathes independently, with a soft glow that builds naturally where lines overlap.

![Light Mode and timeline controls](docs/screenshots/timeline-light.png)

The count reads **current cell / total cells + unit**. The sun / moon switches appearance. The solid-dot button returns to now, and the animated asterisk opens your stages.

### Chapters you can edit

Set your birthday, name your stages, and choose their dates. Shared boundaries keep adjacent stages connected. Add a future stage or leave the final one ongoing. Click **Save** to keep stage edits.

![Life stage editor](docs/screenshots/life-stages.png)

The calendar lets you jump directly to a month and year. A stage’s asterisk gains one evenly spaced line with each new chapter.

![Date picker](docs/screenshots/date-picker.png)

**Background opacity** adjusts the material without fading the stars or text, and saves automatically. The title and close button stay visible while the list scrolls.

![Background opacity and sticky title](docs/screenshots/appearance-scroll.png)

### At home on your desktop

Drag the top empty area to move the window, or hold **Option ⌥** and drag anywhere. Drag an edge or corner to resize freely; minimum size is 500 × 400.

Click the menu-bar asterisk for these controls:

![Menu-bar controls](docs/screenshots/menu-bar.png)

| Menu item | What it does |
| --- | --- |
| **Show Life Asterisk** | Brings the app forward as a normal window |
| **Keep on Desktop** | Places it behind other app windows; click again to turn this off |
| **Quit Life Asterisk** | Exits the app and removes its menu-bar icon |

Feature screenshots above use the local web preview. The native app uses macOS glass; the browser uses a simulated wallpaper. [See the native window and complete instructions →](README.zh-CN.md#安装与更新)

## Compatibility & limits

| Platform | Availability |
| --- | --- |
| Apple Silicon Mac, macOS 13+ | Current arm64 build; launch-tested on the development Mac, not every supported OS version |
| Intel Mac | No Intel or Universal package |
| Windows / Linux | No desktop app; web preview only, without desktop placement or native glass |
| iPhone / iPad / Android | No app or widget; mobile browsers are not a tested product target |
| macOS 12 or earlier | Not supported by the current build |

- Dates use **America/New_York**. Birth time and timezone settings are not available yet.
- Years and months follow birthday anniversaries; days follow calendar dates. Hours and finer units count actual elapsed seconds. A cell spanning two stages uses the stage at its start.
- The total includes the current unfinished cell and any planned future dates. This is a personal timeline, not a lifespan prediction.
- Data stays on the device. Native and browser storage are separate. No cloud sync, import / export, or built-in backup. Stage edits require **Save**; appearance changes save automatically.
- This is a desktop window, not a system widget or live wallpaper. Desktop mode can be covered by other windows. No launch at login, automatic updates, notifications, or reminders.
- Window size, position, and desktop mode are not restored after restart. Multi-display, full-screen, and Stage Manager combinations are not comprehensively tested.
- Dense grids cost more to render. Visible cells and light textures are cached, animation is capped around 30fps, and pauses when settings are open or the page is hidden. Full occlusion detection and long-term power benchmarks are still pending.

[完整中文说明与使用限制](README.zh-CN.md#当前限制与注意事项)

## Development

Vanilla HTML / CSS / JavaScript, wrapped in Swift AppKit / WKWebView. No frontend framework, account system, remote API, or telemetry.

```bash
node --test *.test.js
bash macos/build.sh
codesign --verify --deep --strict "build/Life Asterisk.app"
```

`macos/` contains the native shell, `docs/screenshots/` contains the guide images, and `build/` contains ignored local artifacts.
