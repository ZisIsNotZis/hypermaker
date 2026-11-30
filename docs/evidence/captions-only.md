# Two handwritten lines → a captions-only film

Measured 2026-11-28 with **no usable speech engine** in the replay environment. No model, account or image upload was used.

## What a person does

1. Start from a blank canvas. Add a `plain` text card and write two short lines:

   ```
   The flood washes the market road away.
   By dawn, the village takes the high crossing.
   ```

2. Make two `titlecard` image cards locally. Link the text and then both pictures to a `firstcut`
   video card. The card says **Captions only (no audio)**.
3. Press **Make**, play the film. Change only the second picture card, press **Make** again, then
   choose **kept v1** to restore the first film. The links stay in place.

The script was [test/story-captions-only.mjs](../../test/story-captions-only.mjs). It drives the
real canvas and blocks every non-local browser request. It also blocks both upload routes, and
sets a Codex fixture that would write a marker if called; no marker was written.

Replay from the repository root, with a local Chromium:

```bash
export HYPERMAKER_CHROME=/path/to/existing/chromium
node test/story-captions-only.mjs
```

Set `STORY_OUT=/some/dir` to choose where evidence is kept. Otherwise it is written to
`.tmp/story-captions-only/`.

## What the run measured

- The model was never invoked and no browser request left `127.0.0.1`; image upload was never used.
- The first MP4 is 6.00 seconds, 1280×720 h264. `ffprobe` lists **one video stream and zero audio
  streams**. Its SHA-256 is `bfd3ebf8a073d02367b4c840b3966c8a3120d9d1d637ee21258a4bc4f5613ac5`.
- The two scenes are 0–3 s and 3–6 s. Their captions are the two distinct handwritten lines. The cues
  are on screen for 3 s each at 12.7 and 15.0 characters/s, below the 20 characters/s gate.
- Each scene's midpoint frame was compared with its source picture: 0.927 and 0.915.
  The bright caption region was present at each scene's first, middle and last sampled frame.
- Chromium played the first MP4 from `0:00` through both acts to its natural end (`ended: true`).
- Changing only act II's image card produced a different MP4. Act I's extracted frame stayed
  byte-identical; act II's changed.
- The visible **kept v1** button restored the original MP4 byte for byte, and Chromium played that
  original again. The three links were unchanged, and the second cut remained listed as `v2`.
  The saved workspace record gives both the restored film and its kept alternative their own
  scene plan and composition path.

Four screenshots sit beside this page in [`captions-only/`](captions-only/): `canvas-first.png`
is the canvas after the first cut, and `canvas-restored.png` is it after **kept v1** - the film card
reads *Market road closed* again while the act II card still holds the recut picture (*Crossing at
sunrise*), which is what "restored the film, not the cards" looks like. `first-act-1.png` and
`first-act-2.png` are the two midpoint frames cut from the restored film itself - visual evidence of
the words, not only of caption pixels. [`captions-only/first.mp4`](captions-only/first.mp4) is the film this page's
sha256 describes and `captions-only/recut.mp4` is the recut, both playable from a clone;
[`captions-only/receipt.json`](captions-only/receipt.json) has the measured timings, scene matches
and both film hashes. Set `STORY_OUT=.tmp/story-captions-only` if you re-run the script and you
will get the same file names in that directory instead.

## What this does not claim

- It did not use a real photo pair. Both pictures were locally rendered title cards, because the
  walk deliberately made no upload. The scene matcher can reject a pair that is visually too
  similar; distinct title cards have a clear enough match.
- It did not test a machine with a speech engine. The narrated path is covered by the existing
  `npm test` film tests and remains selected when audio is linked.
- A web-page reload was tested, not a server restart. The replay separately parses the saved workspace to check the kept film record.
