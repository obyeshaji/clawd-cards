<p align="center">
  <img src="assets/banner.gif" width="100%" alt="Clawd Cards: animated Discord art for Claude Code">
</p>

<p align="center">
  <b>24 transparent pixel-art animations that show what Claude Code is doing, live on your Discord profile.</b>
</p>

<p align="center">
  <a href="#gallery"><img src="https://img.shields.io/badge/animations-24-de7d58?style=flat-square" alt="24 animations"></a>
  <a href="#install"><img src="https://img.shields.io/badge/installer-macOS-5c98ec?style=flat-square" alt="macOS installer"></a>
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
    <td align="center" width="160"><img src="gifs/cooking.gif" width="130" alt="Clawd: Cooking up code"><br><sub><b>Cooking up code</b></sub></td>
    <td align="center" width="160"><img src="gifs/forging.gif" width="130" alt="Clawd: Forging edits"><br><sub><b>Forging edits</b></sub></td>
    <td align="center" width="160"><img src="gifs/crafting.gif" width="130" alt="Clawd: Crafting code"><br><sub><b>Crafting code</b></sub></td>
    <td align="center" width="160"><img src="gifs/brewing.gif" width="130" alt="Clawd: Brewing code"><br><sub><b>Brewing code</b></sub></td>
  </tr>
</table>

### Reading files

<table>
  <tr>
    <td align="center" width="160"><img src="gifs/spelunking.gif" width="130" alt="Clawd: Spelunking files"><br><sub><b>Spelunking files</b></sub></td>
    <td align="center" width="160"><img src="gifs/perusing.gif" width="130" alt="Clawd: Perusing files"><br><sub><b>Perusing files</b></sub></td>
    <td align="center" width="160"><img src="gifs/deciphering.gif" width="130" alt="Clawd: Deciphering code"><br><sub><b>Deciphering code</b></sub></td>
  </tr>
</table>

### Running commands

<table>
  <tr>
    <td align="center" width="160"><img src="gifs/tinkering.gif" width="130" alt="Clawd: Tinkering"><br><sub><b>Tinkering</b></sub></td>
    <td align="center" width="160"><img src="gifs/conjuring.gif" width="130" alt="Clawd: Conjuring commands"><br><sub><b>Conjuring commands</b></sub></td>
    <td align="center" width="160"><img src="gifs/whirring.gif" width="130" alt="Clawd: Whirring"><br><sub><b>Whirring</b></sub></td>
  </tr>
</table>

### Running tests, browsing, delegating

<table>
  <tr>
    <td align="center" width="160"><img src="gifs/percolating.gif" width="130" alt="Clawd: Percolating tests"><br><sub><b>Percolating tests</b></sub></td>
    <td align="center" width="160"><img src="gifs/surfing.gif" width="130" alt="Clawd: Surfing the web"><br><sub><b>Surfing the web</b></sub></td>
    <td align="center" width="160"><img src="gifs/orbiting.gif" width="130" alt="Clawd: Orbiting the web"><br><sub><b>Orbiting the web</b></sub></td>
    <td align="center" width="160"><img src="gifs/herding.gif" width="130" alt="Clawd: Herding agents"><br><sub><b>Herding agents</b></sub></td>
  </tr>
</table>

### Using other tools

<table>
  <tr>
    <td align="center" width="160"><img src="gifs/noodling.gif" width="130" alt="Clawd: Noodling"><br><sub><b>Noodling</b></sub></td>
    <td align="center" width="160"><img src="gifs/juggling.gif" width="130" alt="Clawd: Juggling tools"><br><sub><b>Juggling tools</b></sub></td>
    <td align="center" width="160"><img src="gifs/moonwalking.gif" width="130" alt="Clawd: Moonwalking"><br><sub><b>Moonwalking</b></sub></td>
  </tr>
</table>

### Thinking

<table>
  <tr>
    <td align="center" width="160"><img src="gifs/pondering.gif" width="130" alt="Clawd: Pondering"><br><sub><b>Pondering</b></sub></td>
    <td align="center" width="160"><img src="gifs/galaxy-braining.gif" width="130" alt="Clawd: Galaxy-braining"><br><sub><b>Galaxy-braining</b></sub></td>
    <td align="center" width="160"><img src="gifs/puzzling.gif" width="130" alt="Clawd: Puzzling"><br><sub><b>Puzzling</b></sub></td>
  </tr>
</table>

### Everything in between

<table>
  <tr>
    <td align="center" width="160"><img src="gifs/compacting.gif" width="130" alt="Clawd: Compacting context"><br><sub><b>Compacting context</b></sub></td>
    <td align="center" width="160"><img src="gifs/waiting.gif" width="130" alt="Clawd: Waiting on you"><br><sub><b>Waiting on you</b></sub></td>
    <td align="center" width="160"><img src="gifs/shipping.gif" width="130" alt="Clawd: Shipped something"><br><sub><b>Shipped something</b></sub></td>
    <td align="center" width="160"><img src="gifs/sleeping.gif" width="130" alt="Clawd: Idle"><br><sub><b>Idle</b></sub></td>
  </tr>
</table>

## Install

You need macOS, Node 18 or newer, the Discord desktop app, and [claude-rpc](https://github.com/rar-file/claude-rpc), which puts Claude Code on your Discord profile.

```bash
npx claude-rpc setup
git clone https://github.com/obyeshaji/clawd-cards.git
cd clawd-cards && ./install.sh
```

The installer saves your current claude-rpc settings, replaces the card's text and images, and adds a small background process that starts at login. `./uninstall.sh` removes it and puts your saved settings back.

### Just want the GIFs?

They work anywhere that takes an image link. Each one is 480 x 480 with a transparent background:

```
https://cdn.jsdelivr.net/gh/obyeshaji/clawd-cards@v1.0.0/gifs/cooking.gif
```

On Windows or Linux, you can put these links under `statusAssets` in your claude-rpc config. You get one animation per status, without the per-tool sync.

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

The card shows the general kind of activity and your usage totals. The installer removes project names, file names, commit messages and tool names from the card text, and turns off the button that links to your repo. The sync runs on your machine and makes no network requests; Discord loads the images from jsDelivr.

## Make your own

Every scene is a short Python function that draws on a 48 x 48 grid.

```bash
pip install pillow
python3 src/draw.py            # draw every scene
python3 src/draw.py cooking    # draw one
npm test                       # check the sync and that every image exists
```

To add a scene, write a function in [`src/draw.py`](src/draw.py), add it to `SCENES`, then pair it with some text in [`src/card-sync.mjs`](src/card-sync.mjs). To use your own images on the card, host them somewhere public and change `BASE` in that file.

| Path | What it is |
|---|---|
| [`gifs/`](gifs) | The 24 animations |
| [`src/draw.py`](src/draw.py) | Draws the animations |
| [`src/card-sync.mjs`](src/card-sync.mjs) | Matches the card to what Claude is doing |
| [`src/art.py`](src/art.py) | Draws the banner and demo on this page (macOS fonts) |

## Credits and license

The code and drawings are under the [MIT license](LICENSE). The Discord connection is [claude-rpc](https://github.com/rar-file/claude-rpc) by rar-file.

This is unofficial fan art. Clawd and Claude belong to Anthropic, and this project is not affiliated with or endorsed by Anthropic or Discord. The MIT license does not cover their names, characters or trademarks.
