#!/bin/bash
# Installs the clawd-cards sync for claude-rpc on macOS. Undo with ./uninstall.sh
set -euo pipefail
cd "$(dirname "$0")"

LABEL="clawd-cards.sync"
APP="$HOME/Library/Application Support/claude-rpc"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

[ "$(uname)" = "Darwin" ] || { echo "This installer is for macOS only."; exit 1; }
NODE="$(command -v node)" || { echo "Node 18 or newer is required."; exit 1; }
[ -f "$APP/config.json" ] || { echo "Set up claude-rpc first: npx claude-rpc setup"; exit 1; }

cp src/card-sync.mjs "$APP/clawd-cards.mjs"
"$NODE" "$APP/clawd-cards.mjs" --setup

mkdir -p "$(dirname "$PLIST")"
cat > "$PLIST" <<XML
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE</string>
    <string>$APP/clawd-cards.mjs</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>30</integer>
  <key>ProcessType</key><string>Background</string>
</dict>
</plist>
XML
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Done. Clawd is on your card while Claude Code is running."
