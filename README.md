<p align="center">
  <img src="assets/banner.gif" width="100%" alt="Clawd Cards: animated Discord art for Claude Code">
</p>

<p align="center">
  <b>24 transparent pixel-art animations that show what Claude Code is doing, live on your Discord profile.</b>
</p>

<p align="center">
  <a href="https://github.com/obyeshaji/clawd-cards/actions/workflows/test.yml"><img src="https://github.com/obyeshaji/clawd-cards/actions/workflows/test.yml/badge.svg?branch=main" alt="Test status"></a>
  <a href="#gallery"><img src="https://img.shields.io/badge/animations-24-de7d58?style=flat-square" alt="24 animations"></a>
  <a href="#install"><img src="https://img.shields.io/badge/runs%20on-macOS%20%7C%20Windows%20%7C%20Linux-5c98ec?style=flat-square" alt="Runs on macOS, Windows and Linux"></a>
  <a href="https://github.com/rar-file/claude-rpc"><img src="https://img.shields.io/badge/works%20with-claude--rpc-a474e4?style=flat-square" alt="Works with claude-rpc"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-68c46c?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <img src="assets/card.gif" width="720" alt="The Discord card changing scene as Claude switches between tools">
</p>

Claude edits a file and Clawd starts cooking. Claude searches the web and Clawd goes surfing. The text and the animation always change together.

## Gallery

### Editing code

<table>
  <tr>
    <td align="center"><img src="gifs/cooking.gif" width="112" alt="Clawd: Cooking up code"><br><sub><b>Cooking up code</b></sub></td>
    <td align="center"><img src="gifs/forging.gif" width="112" alt="Clawd: Forging edits"><br><sub><b>Forging edits</b></sub></td>
    <td align="center"><img src="gifs/crafting.gif" width="112" alt="Clawd: Crafting code"><br><sub><b>Crafting code</b></sub></td>
    <td align="center"><img src="gifs/brewing.gif" width="112" alt="Clawd: Brewing code"><br><sub><b>Brewing code</b></sub></td>
  </tr>
</table>

### Reading files

<table>
  <tr>
    <td align="center"><img src="gifs/spelunking.gif" width="112" alt="Clawd: Spelunking files"><br><sub><b>Spelunking files</b></sub></td>
    <td align="center"><img src="gifs/perusing.gif" width="112" alt="Clawd: Perusing files"><br><sub><b>Perusing files</b></sub></td>
    <td align="center"><img src="gifs/deciphering.gif" width="112" alt="Clawd: Deciphering code"><br><sub><b>Deciphering code</b></sub></td>
  </tr>
</table>

### Running commands

<table>
  <tr>
    <td align="center"><img src="gifs/tinkering.gif" width="112" alt="Clawd: Tinkering"><br><sub><b>Tinkering</b></sub></td>
    <td align="center"><img src="gifs/conjuring.gif" width="112" alt="Clawd: Conjuring commands"><br><sub><b>Conjuring commands</b></sub></td>
    <td align="center"><img src="gifs/whirring.gif" width="112" alt="Clawd: Whirring"><br><sub><b>Whirring</b></sub></td>
  </tr>
</table>

### Running tests, browsing, delegating

<table>
  <tr>
    <td align="center"><img src="gifs/percolating.gif" width="112" alt="Clawd: Percolating tests"><br><sub><b>Percolating tests</b></sub></td>
    <td align="center"><img src="gifs/surfing.gif" width="112" alt="Clawd: Surfing the web"><br><sub><b>Surfing the web</b></sub></td>
    <td align="center"><img src="gifs/orbiting.gif" width="112" alt="Clawd: Orbiting the web"><br><sub><b>Orbiting the web</b></sub></td>
    <td align="center"><img src="gifs/herding.gif" width="112" alt="Clawd: Herding agents"><br><sub><b>Herding agents</b></sub></td>
  </tr>
</table>

### Using other tools

<table>
  <tr>
    <td align="center"><img src="gifs/noodling.gif" width="112" alt="Clawd: Noodling"><br><sub><b>Noodling</b></sub></td>
    <td align="center"><img src="gifs/juggling.gif" width="112" alt="Clawd: Juggling tools"><br><sub><b>Juggling tools</b></sub></td>
    <td align="center"><img src="gifs/moonwalking.gif" width="112" alt="Clawd: Moonwalking"><br><sub><b>Moonwalking</b></sub></td>
  </tr>
</table>

### Thinking

<table>
  <tr>
    <td align="center"><img src="gifs/pondering.gif" width="112" alt="Clawd: Pondering"><br><sub><b>Pondering</b></sub></td>
    <td align="center"><img src="gifs/galaxy-braining.gif" width="112" alt="Clawd: Galaxy-braining"><br><sub><b>Galaxy-braining</b></sub></td>
    <td align="center"><img src="gifs/puzzling.gif" width="112" alt="Clawd: Puzzling"><br><sub><b>Puzzling</b></sub></td>
  </tr>
</table>

### Everything in between

<table>
  <tr>
    <td align="center"><img src="gifs/compacting.gif" width="112" alt="Clawd: Compacting context"><br><sub><b>Compacting context</b></sub></td>
    <td align="center"><img src="gifs/waiting.gif" width="112" alt="Clawd: Waiting on you"><br><sub><b>Waiting on you</b></sub></td>
    <td align="center"><img src="gifs/shipping.gif" width="112" alt="Clawd: Shipped something"><br><sub><b>Shipped something</b></sub></td>
    <td align="center"><img src="gifs/sleeping.gif" width="112" alt="Clawd: Idle"><br><sub><b>Idle</b></sub></td>
  </tr>
</table>

## Install

**1. Set up [claude-rpc](https://github.com/rar-file/claude-rpc)**, which puts Claude Code on your Discord profile. Skip this if you already use it.

```bash
npx claude-rpc setup
```

**2. Add Clawd.**

```bash
git clone https://github.com/obyeshaji/clawd-cards.git
node clawd-cards install
```

That's it. Use Claude Code with the Discord desktop app open, and Clawd shows up. It starts again by itself every time you log in.

| Command | What it does |
|---|---|
| `node clawd-cards status` | Checks every part and tells you how to fix what's broken |
| `node clawd-cards uninstall` | Removes it and puts your previous card back |

Run these from the folder you cloned into. Add `--no-autostart` to `install` if you don't want a login item.

To update, run `git -C clawd-cards pull` and then `node clawd-cards install` again.

### What it works with

| | Supported |
|---|---|
| Systems | macOS, Windows and Linux. Every change is installed and tested on all three. |
| Claude Code | The terminal, and the Code tab in the Claude desktop app. Regular Claude chats don't report activity. |
| Discord | The desktop app. Discord in a browser can't receive the card. |
| Needs | Node 18 or newer, and Git |

WSL and Discord installed through Flatpak or Snap haven't been tested. If you try one, please open an issue and say how it went.

### Just want the GIFs?

**[Download all 24 as a ZIP](https://github.com/obyeshaji/clawd-cards/releases/download/v1.1.1/clawd-gifs.zip)**, or click any animation in the [gallery](#gallery) to open it. Each one is 480 x 480 with a transparent background.

To use one by link, on a website or in another Discord tool, right-click its name and copy the address:

[brewing](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/brewing.gif) · [compacting](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/compacting.gif) · [conjuring](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/conjuring.gif) · [cooking](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/cooking.gif) · [crafting](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/crafting.gif) · [deciphering](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/deciphering.gif) · [forging](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/forging.gif) · [galaxy-braining](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/galaxy-braining.gif) · [herding](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/herding.gif) · [juggling](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/juggling.gif) · [moonwalking](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/moonwalking.gif) · [noodling](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/noodling.gif) · [orbiting](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/orbiting.gif) · [percolating](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/percolating.gif) · [perusing](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/perusing.gif) · [pondering](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/pondering.gif) · [puzzling](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/puzzling.gif) · [shipping](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/shipping.gif) · [sleeping](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/sleeping.gif) · [spelunking](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/spelunking.gif) · [surfing](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/surfing.gif) · [tinkering](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/tinkering.gif) · [waiting](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/waiting.gif) · [whirring](https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/whirring.gif)

## Troubleshooting

Start with `node clawd-cards status`.

- **Nothing shows on Discord.** Open the desktop app and turn on activity sharing under Activity Privacy in Discord's settings. `claude-rpc doctor` checks the connection.
- **A plain "Claude" card with a question mark shows instead.** Discord is detecting the Claude app by itself. Turn off detection for Claude under Registered Games in Discord's settings.
- **The card disappears when Claude is idle.** claude-rpc hides it after a short pause. To keep it up for 30 minutes, add `"idleWhenOpen": true` and `"staleSessionMin": 30` to your claude-rpc `config.json`.
- **It stopped after a Node update.** Run `npx claude-rpc setup`, then install Clawd again.

## How it works

```mermaid
flowchart LR
    A[Claude Code] -->|hooks| B[claude-rpc]
    B -->|kind of tool in use| C[clawd-cards]
    C -->|matching text and GIF| B
    B --> D[Discord card]
```

1. claude-rpc records which tool Claude Code is using.
2. `card-sync.mjs` checks every two seconds and sorts the tool into an activity, such as editing, reading or browsing.
3. It picks a scene for that activity and updates the text and image in one write, so they never disagree.

Each scene stays up for at least 12 seconds. If Claude keeps doing the same thing, Clawd switches to another matching scene after about 30.

## Privacy

The card shows the general kind of activity and your usage totals. The installer removes project names, file names, commit messages and tool names from the card text, and turns off the button that links to your repo.

The sync runs on your machine, sends nothing anywhere and has no dependencies. Discord loads the images from jsDelivr.

claude-rpc is a separate project with its own choices. Its setup offers to publish a public profile, which you can decline, and it sends anonymous usage totals unless you run `claude-rpc community off`.

## Make your own

Every scene is a short Python function that draws on a 48 x 48 grid.

```bash
pip install pillow
python3 src/draw.py            # draw every scene
python3 src/draw.py cooking    # draw one
npm test                       # check the sync and every image
```

To add a scene, write a function in [`src/draw.py`](src/draw.py), add it to `SCENES`, then pair it with some text in [`src/card-sync.mjs`](src/card-sync.mjs). To use your own images on the card, host them somewhere public and change `BASE` in that file. [CONTRIBUTING.md](CONTRIBUTING.md) has the details.

| Path | What it is |
|---|---|
| [`gifs/`](gifs) | The 24 animations |
| [`src/draw.py`](src/draw.py) | Draws the animations |
| [`src/card-sync.mjs`](src/card-sync.mjs) | Matches the card to what Claude is doing |
| [`src/cli.mjs`](src/cli.mjs) | The install, status and uninstall commands |
| [`src/art.py`](src/art.py) | Draws the banner and demo on this page (macOS fonts) |

Using Codex instead? See [Codex Cards](https://github.com/obyeshaji/codex-cards).

## Credits and license

The code and drawings are under the [MIT license](LICENSE). The Discord connection is [claude-rpc](https://github.com/rar-file/claude-rpc) by rar-file.

This is unofficial fan art. Clawd and Claude belong to Anthropic, and this project is not affiliated with or endorsed by Anthropic or Discord. The MIT license does not cover their names, characters or trademarks.
