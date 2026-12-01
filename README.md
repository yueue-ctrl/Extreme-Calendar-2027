# Life Asterisk

[简体中文](README.zh-CN.md)

Life Asterisk is a Mac desktop companion that turns the time you’ve lived into a field of stars. It starts with your birthday. Each stage of your life adds a new asterisk shape, building a personal pattern that grows with you.

Move between years, months, days, hours, minutes, and seconds. Look back at a chapter, find where you are now, or leave it quietly on your desktop. Native frosted glass, softly glowing asterisks, and everything saved on your Mac. No account or internet connection needed.


![Life Asterisk in Dark Mode](docs/screenshots/timeline-dark.png)

## Install — build on your Mac

**Local building is the recommended installation method.** Downloaded preview apps are not signed with an Apple Developer ID or notarized, and can be blocked by macOS. They are not a reliable one-click installer.

Requires an **Apple Silicon (M-series) Mac with macOS 13+**. Install Apple's command-line developer tools once:

```bash
xcode-select --install
```

Download the complete project using **Code → Download ZIP**, unzip it, and open Terminal in that folder. You do not have to use Git. Run:

```bash
bash macos/build.sh
open "build/Life Asterisk.app"
```

The build creates your own locally signed app at `build/Life Asterisk.app`. You can then move the whole app into Applications. Look for the menu-bar asterisk and choose **Show Life Asterisk**. No npm dependencies or web server are needed; Node.js is only needed to run the tests.

To update, choose **Quit Life Asterisk**, get the latest source, and rebuild. Local building does not provide Apple notarization or guarantee acceptance under organization-managed security policies. Preview ZIPs remain available under [Releases](https://github.com/yueue-ctrl/Extreme-Calendar-2027/releases) for testing, with the same unsigned-app limitation.

## Features

### Your life, at different scales

**Unit** changes the time represented by each cell: Yr (year), Mo (month), Day, Hr (hour), Min (minute), and Sec (second). The track and its evenly spaced ticks stay fixed when you change units. **Cell** changes its physical size, with 48px as the default. Scroll to explore; changing units keeps the present in view.

A filled cell takes the shape of its life stage. A solid dot marks the present, and muted dots continue toward your planned future dates. Each asterisk stays still, with a soft glow that builds naturally where lines overlap.

![Dark Mode and timeline controls](docs/screenshots/timeline-controls.png)

The count reads **current cell / total cells + unit**. The sun / moon switches appearance. The solid-dot button returns to now, and the animated asterisk opens your stages.

### Chapters you can edit

Set your birthday, name your stages, and choose their dates. Shared boundaries keep adjacent stages connected. Add a future stage or leave the final one ongoing. Click **Save** to keep stage edits.

![Life stage editor](docs/screenshots/life-stages.png)

The calendar lets you jump directly to a month and year. A stage’s asterisk gains one evenly spaced line with each new chapter.

![Date picker](docs/screenshots/date-picker.png)

Open **Life stages** with the asterisk icon at the top right, then scroll below **Add stage / Save** to find **Asterisk glow**, above **Background opacity**. It adjusts the asterisks’ glow from 0% (crisp lines, no halo) to 100% (a softer, stronger halo). The bright core and glow are stronger at nonzero settings, while the geometry stays fixed. Drag the slider to preview the glow immediately on the grid behind the editor. The setting saves automatically.

**Glow off · 0%**

![Crisp asterisks without glow](docs/screenshots/asterisk-glow-off.png)

**Glow on · 100%**

![Asterisks with full glow](docs/screenshots/asterisk-glow-on.png)

**Background opacity** ranges from 0% to 100%, including both endpoints, and adjusts the material without fading the stars or text. Changes save automatically. The title and close button stay visible while the list scrolls.

![Dark Mode: glow, background opacity, and sticky title](docs/screenshots/appearance-scroll.png)

### At home on your desktop

Drag the top empty area to move the window, or hold **Option ⌥** and drag anywhere. Drag an edge or corner to resize freely; minimum size is 500 × 400.

Life Asterisk lives in the **macOS menu bar at the top right of your screen**. Look for the asterisk beside your other status icons; the app has no Dock icon. The icon is marked in the menu-bar close-up below.

![Menu bar location — Life Asterisk icon](docs/screenshots/menu-bar-location.png)

Click that asterisk for these controls:

![Click the asterisk to show the app controls](docs/screenshots/menu-window.png)

| Menu item | What it does |
| --- | --- |
| **Show Life Asterisk** | Brings the app forward as a normal window |
| **Keep on Desktop** | Places it behind other app windows; click again to turn this off |
| **Quit Life Asterisk** | Exits the app and removes its menu-bar icon |

Screenshots show the native Mac app. Each complete window is placed on a neutral background so its rounded corners stay visible. The menu-bar close-ups above show where to click and the controls that appear. [See the native window and complete instructions →](README.zh-CN.md#安装与更新推荐本地构建)

### A lighter view

Prefer a bright background? Click the moon / sun icon to switch to **Light Mode**: black asterisks on a light surface, with the same timeline and glow controls.

![Life Asterisk in Light Mode](docs/screenshots/timeline-light.png)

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
- Data stays on the device. Native and browser storage are separate. No cloud sync, import / export, or built-in backup. Stage edits require **Save**; blur, opacity, and mode changes save automatically.
- This is a desktop window, not a system widget or live wallpaper. Desktop mode can be covered by other windows. No launch at login, automatic updates, notifications, or reminders.
- Window size, position, and desktop mode are not restored after restart. Multi-display, full-screen, and Stage Manager combinations are not comprehensively tested.
- Dense grids cost more to render. Visible cells and light textures are cached, scale transitions are capped around 30fps, and idle asterisks do not run a continuous animation loop. Full occlusion detection and long-term power benchmarks are still pending.

[完整中文说明与使用限制](README.zh-CN.md#当前限制与注意事项)

## Alternative: clone with Git

```bash
git clone https://github.com/yueue-ctrl/Extreme-Calendar-2027.git
cd Extreme-Calendar-2027
bash macos/build.sh
open "build/Life Asterisk.app"
```

Build output is excluded from Git. To create a testing ZIP:

```bash
ditto -c -k --sequesterRsrc --keepParent \
  "build/Life Asterisk.app" "build/Life-Asterisk-macOS.zip"
```

## Development

Vanilla HTML / CSS / JavaScript, wrapped in Swift AppKit / WKWebView. No frontend framework, account system, remote API, or telemetry.

```bash
node --test *.test.js
bash macos/build.sh
codesign --verify --deep --strict "build/Life Asterisk.app"
```

`macos/` contains the native shell, `docs/screenshots/` contains the guide images, and `build/` contains ignored local artifacts.
