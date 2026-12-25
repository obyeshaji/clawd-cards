#!/bin/bash
# Removes the sync and restores the claude-rpc config saved by install.sh.
set -euo pipefail
LABEL="clawd-cards.sync"
APP="$HOME/Library/Application Support/claude-rpc"

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
rm -f "$HOME/Library/LaunchAgents/$LABEL.plist" "$APP/clawd-cards.mjs"

BACKUP="$APP/config.json.before-clawd-cards"
if [ -f "$BACKUP" ]; then
  mv "$BACKUP" "$APP/config.json"
  echo "Removed. Your previous card settings are back."
else
  echo "Removed. No saved config found, so your card text was left as it is."
fi
