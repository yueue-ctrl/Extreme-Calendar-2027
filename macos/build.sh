#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
app_path="$PWD/build/Life Asterisk.app"
mkdir -p "$app_path/Contents/MacOS" "$app_path/Contents/Resources/Web/assets"
swiftc -O -target arm64-apple-macos13.0 -module-cache-path /tmp/life-asterisk-swift-cache macos/main.swift -o "$app_path/Contents/MacOS/LifeAsterisk" -framework Cocoa -framework WebKit
cp index.html glass.css app.js appearance.js breathing.js capacity.js life.js life-ui.js timeline.js date-picker.js "$app_path/Contents/Resources/Web/"
cp assets/stages-1-8.gif "$app_path/Contents/Resources/Web/assets/"
cat > "$app_path/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>CFBundleIdentifier</key><string>com.yueue.lifeasterisk</string><key>CFBundleName</key><string>Life Asterisk</string><key>CFBundleExecutable</key><string>LifeAsterisk</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>0.1.1</string><key>LSMinimumSystemVersion</key><string>13.0</string><key>LSUIElement</key><true/><key>NSHighResolutionCapable</key><true/></dict></plist>
PLIST
codesign --force --deep --sign - "$app_path"
echo "$app_path"
