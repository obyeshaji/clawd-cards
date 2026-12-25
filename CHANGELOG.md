# Changelog

## 1.1.1

- Install by cloning the repo and running `node clawd-cards install`. npm 12 blocks installing straight from GitHub, so the `npx` command from 1.1.0 fails there.

## 1.1.0

- Install, update, check and remove with one command on macOS, Windows and Linux.
- `status` finds common problems and says how to fix them.
- Uninstalling restores your card and keeps other claude-rpc settings you changed since.
- Recognizes PowerShell commands and more kinds of tools.
- Follows Claude Code even when Windows gives login programs a different temp folder.
- Replaces `install.sh` and `uninstall.sh`. If you used them, run the old `./uninstall.sh` before updating.

## 1.0.0

- 24 animations, the card sync and a macOS installer.
