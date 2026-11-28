# A short film someone else can use: the balcony note

**Scope:** one independent AI creator with their own local material, an AI recipient, one captions-only film, one change, and recovery of the original delivery file. The running product was the published [`06c4be96`](https://github.com/ZisIsNotZis/hypermaker/tree/06c4be968136d2778cb99e3c202d2baec057e26e), with an initially empty persistent workspace. The creator did not read the project scripts or source and used only the browser UI to make the film. No model, speech engine, external messages or network materials were used. The creator wrote their intent before opening the canvas; the recipient received only the first MP4.

## What the creator made

A silent «阳台小便条» (“balcony note”) for a neighbour looking after a balcony: do not water today, and move the blue pot to the window. The creator drew the two 16:9 cards locally and used a two-line text card for the subtitles. They were willing to send the first MP4 on its own: the main text was large, each act stayed for three seconds, and neither endpoint showed the canvas or unrelated material. The author found that the dark subtitle band obscured the small page number printed on the still, but not the directions.

The first attempt to make any export **failed**. With the canvas already open in a browser, the video card said “Rendering a film needs a browser for Remotion” and Download was unavailable. Restarting with `HYPERMAKER_CHROME` set, using the same workspace, preserved all materials and links. On the existing card, the author pressed **Make** again and downloaded the film; no changes to the inputs were needed.

The author reopened the same URL in a new tab, saw the first cut, and changed just the first subtitle from `今天先别浇水` to `记得先别浇水`. The second line (`把蓝色花盆移到窗边`), pictures, order and settings stayed unchanged. The card distinguished the published film's old text from the next render's new text. After the second cut the author closed all app tabs, opened the same URL, and downloaded the cut and the old version. The original tab was still accidentally open during the edit, so this trial establishes readback in a new tab and recovery after closing all app tabs, not the strict sequence “close the only app tab before editing.” The separate [restart evidence](reopen-film.md) covers reopen and continued editing after stopping both the server and Chromium.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| [`delivery.mp4`](standalone-handoff/delivery.mp4) | 83,480 | `2b907430679ab9ae351f5a730f1f69beb0db7685dd1311dab80feddbd1d8e0dd` |
| [`revision.mp4`](standalone-handoff/revision.mp4) | 83,154 | `526ac4506ca029446a2798c1f637bc7ccb56ac29078d00aacffb3c9053e2a94b` |
| `retrieved-v1.mp4` | 83,480 | `2b907430679ab9ae351f5a730f1f69beb0db7685dd1311dab80feddbd1d8e0dd` |

After reopening, selecting `v1` under `kept` and pressing **Download** (not **Make**) gave `retrieved-v1.mp4`. `cmp` returned zero against the original. The author decoded all 180 frames of the first file: 1280×720, H.264, 30 fps, 6 seconds, no audio stream.

In a follow-up on the same canvas, the author explicitly closed the only app tab, confirmed only `about:blank` remained, then reopened the same URL. They changed one character in the second subtitle (`移` → `搬`), left the rest intact, and pressed **Make** once on the text card and once on the video card. The resulting v3 was 83,289 bytes; all 180 frames decoded and the new subtitle was visible at 4.5 seconds. Selecting kept `v1` and downloading without rendering gave `reopen-retrieved-v1.mp4`; an independent `cmp` again returned zero against the original. This covers the strict close-before-edit order separately from the first trial. The duplicate downloads and third cut are not bundled.

## What the recipient got from the MP4 alone

The recipient independently described a note for someone temporarily looking after balcony plants (such as a housemate or family member): don’t water today and move the blue pot to the window. Both actions, the pot colour and the destination matched the author’s prior intent. The recipient would act on it if sent directly the same day and they knew the balcony. They would not rely on “today” after a delayed open or a forward: the file gives no date. That is a wording limitation for this deliverable, not a reason to change the editor. The first cut remains exactly what was given to the recipient. No one actually sent it outside the trial or moved a pot.

On the same host, a separate Windows Edge configuration loaded only the MP4 via a local loopback player, ran at 1× to a natural `ended` at 6.000 seconds, and reported 180 frames and zero drops. The independent reading came from five sampled decoded frames, not from manually watching every frame. The MP4 contained only a video track; there was no listening test or check on another device or a messaging app.

## The setup fix

Both Quick starts now show the Chromium setting before the first render and explain how to retry on the same canvas. This is a documentation change, not auto-discovery or an in-app setup wizard. A second operator independently started a fresh workspace with `HYPERMAKER_CHROME=… npm run dev`, imported two local images at the normal entry, and downloaded a six-second silent MP4 on the first Make. Their separate file played from `file://` to its natural end after stopping the server. This validates the launch recipe with installed Linux/WSL prerequisites, not clean-machine installation or native Windows rendering.

## Replay on a local checkout

1. Use the [Quick start](../../README.md#quick-start); use a working Chromium executable and a fresh `HYPERMAKER_WORKDIR`. Open the normal canvas page (default `http://127.0.0.1:8787`). Import [`01-today.png`](standalone-handoff/01-today.png) and then [`02-window.png`](standalone-handoff/02-window.png) using **+ File**. The inputs already contain rasterized Chinese artwork; use a CJK font on the renderer machine for the added Chinese subtitles.
2. Make a `text / plain` card with the two original subtitle lines above. Make a `video / firstcut` card, drag the two image card headers in order and then the text card header onto it. Check **Next cut picture order** and **Captions only (no audio): 2 acts**. Press **Make**, then **Download** and save the file somewhere outside the workspace.
3. Close the app tab, then open the same workspace again. Change only the first line on the text card, press **Make** there, then **Make** on the video card. **Download** the revision. Read both acts in a standalone player, not just inside the card.
4. On the video card select the kept first version and download it without rendering again. Use `cmp delivery.mp4 retrieved-v1.mp4` to compare files from **your own** run. The reference hashes identify the bundled files, not a promise of identical re-encoding with different fonts or renderers.

Use the [existing browser walks](three-act-story.md) for window size, picture order, playback without the server, and the separate two-act regression. The author trial tests whether someone can use the path to convey their own message; the scripted checks are complementary and were not rerun for this trial.

## Completion decision

The local captions-only handoff is ready on the configured setup. Keep the broader project open. The highest-value remaining checks are:

- Make and keep a usable cut starting with the **real configured visual drafting route**. Earlier real text and media CLI runs are evidence for their particular adapters, not this route: its real attempt stopped in workspace discovery, and the passing edit-to-film walkthrough used a fixture. Use a small, explicitly budgeted run when authorised; do not respend on the proven local path.
- Open this very MP4 on a genuinely separate device through the intended handoff channel (and, if relevant, after its normal transcode). Check both instructions stay readable and playback ends normally. Two players on one host are not this check.
- Before treating narrated delivery as usable, have an independent person listen to a short exported cut. The built-in voice measured WER 1.0, and the optional eSpeak result of 0.100 is a recognizer measurement, not human comprehension or evidence for natural voice. The `realistic` preset and long jobs also remain unverified advertised paths; do not expand the captions-only slice to cover them.

There is no completed-project marker: once the intended broader scope is settled and verified, the workspace also requires a fixed publication and an independent retrieval.
