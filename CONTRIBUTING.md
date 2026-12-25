# Contributing

New scenes, better mappings and fixes are all welcome.

## Add a scene

1. Write a function in `src/draw.py`. It gets a canvas and a frame number from 0 to 15, and the last frame should lead back into the first.
2. Add it to `SCENES` in the same file and run `python3 src/draw.py your-scene`.
3. Add its text and file name to `SCENES` in `src/card-sync.mjs`. Keep the text under about 20 characters so it fits on the card.
4. Run `npm test`.

Keep backgrounds transparent, draw only original art, and never put file names, commands or project names in the card text.

New images go live with the next release, because the card loads them from a tagged version.

## Tests

`npm test` runs the quick checks. The full test installs for real, so it only runs on GitHub or with `CLAWD_CARDS_E2E=1` and a throwaway home folder.
