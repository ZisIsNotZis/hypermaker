# Evidence kept outside the tests

## `press-word.md`

[A new card's press names one act](press-word.md) records a defect a supervisor saw on a throttled
connection: a new card read **Generate** and then became **Make** under the pointer, because the
word came from `/api/registry` - a request that lands after the card is painted - and the press that
spends a model was the fallback. The registry response is delayed on purpose (not mocked) and the
button is read before and after it arrives: `Generate` at 338 ms, `Make` at 452 ms on a card the
server runs. The page gives the replay command, the four negative controls (including one that was
invalid and thrown away), and the honest boundary: the browser-free half of the suite ran green, a
clean full round was not obtained on this host, and the release evidence is still `a1e0bec`.

## `prompt-box-race/`

[The one unexplained red, resolved](prompt-box-race/receipt-4480.md) is a test that failed once in
four and could not be made to fail again: `two takes get different version numbers` read
`keptTitle` as `asked for: first take`. On this host it is green — 3 isolated runs, the same case
in the four-file shape, 24 consecutive repeats. The test file, the page and the server are
byte-identical from `3778d82` to `aa70764`, so it was not introduced by that round either.

The cause was a repaint that snapshots the record *before* a person's edit and lands *after* it,
putting the old words back in the box the next press sends. The probe fetches a real snapshot in
the browser before the edit and delivers it late through the page's own `apply()` — no page
patching — and the published page then reproduces the recorded value verbatim. Four JSON arms
(red and fixed, each with a control that replays nothing) and the guard's two runs are kept here
with their sha256, and the pre-fix page is `index.before-fix.html`, byte-identical to
`aa70764:public/index.html`. The guard itself lives at the end of an existing case in
`test/versions.test.mjs`, so the declared 232 does not move, and it fails on its own assertion
when the one condition is reverted.

## `docs-id-guard/`

[An id printed in the prose is checked like a promise](docs-id-guard/guard-red-fabricated-commit.log)
keeps the runs of the check in `test/docs.test.mjs` that reads every backticked hex token in the
reader-facing documents - these pages included - and holds it to one of two values: an object
**reachable from some ref** (`git rev-list --all --objects`), or the sha256 of bytes that were
committed here at some point, not only in `HEAD`. The `sha:path` form is judged as the command a
reader runs: a reachable commit that actually holds that path. An id that resolves to neither is a
citation that dead-ends whoever tries it, whatever the sentence around it says.

Four mutations, each red on this check's own assertion and green again once restored: a fabricated
short commit id, a fabricated eight-character digest, a `sha:path` naming a path its commit does not
hold, and a commit this clone still has on disk that no ref can reach. The last is the one a
`git rev-parse --verify` or `git cat-file -e` check calls present and a reader who clones cannot
see, so it is why the rule is reachability rather than existence. Each arm is a separate file here,
and the green runs before and after the mutations are beside them.

Media digests needed no rule of their own, which is worth recording because the opposite was
assumed: a committed mp4 is a blob like any other, so its sha256 is already among the values the
check accepts. What was missing was not a rule but a reader - the pages holding those statements sat
in a list of pages nobody read. [On 2026-12-01 those five pages were read](docs-id-guard/owning-the-list.md),
taking the judged ids from 49 to 112, and the list of unread pages was closed to an empty list so it
cannot be used to make a page green by demoting it.

What this cannot do: it does not verify a shortened digest. These documents abbreviate with `…`,
and a prefix is only checked against *something* committed that starts with it - weaker than the
full digest, and not equivalent to it. It also says nothing about whether the sentence around a
resolving id is true; it checks that the id can be looked up, not that it was used correctly.

The one kind of page that used to be exempt - the three delivered-film pages, whose sha256 values
no clone could confirm because those films were downloaded and played but never committed - is not
exempt any more. [On 2026-12-01 the films themselves were committed](docs-id-guard/owning-the-list.md)
beside those pages, so their digests are ordinary committed-blob digests and the pages are judged by
the same rule as everything else; the exemption list is empty and asserted so.

## `editable-handoff.md`

[Hand off an editable captions-only short](editable-handoff.md) moves an approved cut and a workspace copy from author to editor. The editor revises one subtitle, recovers the approved bytes without switching the canvas, and plays both downloads with the server stopped. Includes the ordinary launch recipe, replay command, and two sample MP4s.

## `narrated-handoff.md`

[Hand off a short with narration](narrated-handoff.md) answers the question a captions-only handoff cannot: two cuts with the **same pictures, the same captions and the same words**, differing only in how fast the narration was read. The editor re-reads one take at another pace, waits for the film card to name the new track, and re-cuts; Compare then has to distinguish the two cuts by their voice and measured pace, because the scenes alone look identical. Each download is decoded and its own AAC track correlated with the WAV it claims - with the other take used as a negative control. Two samples, a Compare screenshot, and the measured receipt are included. **No human listening result**: the replay measures the signal, it cannot show that a person understood either cut, and the receipt says `humanListening: "not assessed"`.

[An independent creator hands off a balcony note](standalone-handoff.md) starts with two local drawings, ships a standalone MP4, makes one subtitle edit, and downloads the originally delivered bytes from the kept version. A blind recipient correctly reads both instructions. Includes the original setup failure, the independent Quick start check and the reusable inputs.

## `three-act-story.md`

[Three local pictures → three-act captioned film](three-act-story.md) replays the first cut, revises only the last caption, and plays the download with the server stopped. It also gives the original two-act regression command.

## `three-take-delivery.md`

[Find a film by the picture and caption, then open the downloaded file](three-take-delivery.md) distinguishes three similar cuts and verifies standalone playback after the local server stops.

## `reopen-film.md`

[Reopen a film, compare its versions, and keep editing](reopen-film.md) restarts the server and Chromium, exports each saved cut without switching, and continues editing from the reopened workspace.

## `local-picture-cut.md`

[Local pictures → handwritten captions → replace act II](local-picture-cut.md) uses the file chooser twice, plays both versions through to the end, and checks that replacing the second picture and restoring the first film do not change the links.

## `captions-only.md`

[Two handwritten lines → captions-only film](captions-only.md) replays the blank canvas with no speech engine, no model and no uploads. It checks the actual video stream and caption timing, replaces only act II, then plays the restored first cut.

## `two-act-script.md`

[Two pictures → editable script → two-act film](two-act-script.md) keeps two results separate: the configured Codex CLI reached a turn but did not complete workspace discovery, while a local fixture drove the complete canvas workflow through script edit, playback and picture swap. It links the replay command and records which files and media measurements prove each step.

## `voice-not-understood.md`

An automatic recognizer transcribes the built-in voice's narration as **nothing at all** (zero
segments, WER 1.0 on the project's own 69-word corpus) while transcribing eSpeak on the same words
at WER 0.043. The file records both measurements, the 69 words, the two repairs to the synthesizer
that were tried and reverted because the number did not move, and the regression that makes changing
the synthesizer dangerous: an in-progress edit made a stored, approved take score 0.435 against its
own words instead of 1.000.

It now also records the fix and its measurement: a take spoken by an installed eSpeak NG, walked
through the canvas into a real film, is transcribed **from the published film's own audio track** at
WER 0.100 (27 of 30 words recovered) with the verdict `understood`, where the built-in voice's is
1.0. The file keeps its first reading (0.133, 26 of 30) beside it, because one of those four
errors turned out to be this repository's arithmetic rather than the engine's: the WAV reader
decoded at `/32768` while the writer encoded at `*32767`, and that one-step difference cost
`harbour` on a take that otherwise reproduced the engine. That includes why the engine's American
voice was chosen (`en-us` 0.043 against `en` 0.116 on the same corpus, both measured), what the
residual three words are - including that "not the pace" was measured false (100/132/175/200 wpm
score 0.067/0.100/0.200/0.167 with different words failing) - and what is still true on a machine
with no engine. `node voice/asr-check.mjs` reproduces the measurement;
`test/story-engine-voice.mjs` walks the whole product.

The earlier verdict is kept, not overwritten: "not intelligible" was true of the built-in voice and
is still true of a machine that has no engine. It was never true of a machine that has one.

## `repace-operator-findings.md`

Three defects in the first version of the "read this take again at another pace" route, found by
an operator walking the canvas rather than by me or by a test I had written: a Stop that published
anyway, a success that never settled the card, and a no-op press that spent a version. The file
records what each reproduction printed, what caused it, and the test that now holds it. Read it
with `docs/impl.md`'s *Reading a take again at another pace*, which describes the design the
failures were in.

## `real-run-stopped-at-workspace-discovery.jsonl`

The name says where it stopped, not what was wrong with the network: the first version of this
file was called `real-run-backend-unreachable`, which asserted a cause the measurements below
do not support.

The real Codex CLI's own transcript from the one attempt to have a model choose a narration
pace, taken **2026-11-28** on `codex-cli 0.172.0`. The binary is installed locally under
`~/.codex/packages/` and credentials are present, so this was not a missing-CLI problem.

Keep the two dates apart, because they are different runs and only one of them succeeded.
The earlier real-model success - three lines of text generated on the canvas - is from
**2026-11-27**, the receipt the README reports for `codex-cli 0.172.0`. The pace attempt
described here is the **next** day and stopped where this file says it did. A single sentence
covering both would credit the pace work with a success it never had.

Every turn failed the same way:

```
workspace routing discovery timed out
```

while reconnecting to `https://chatgpt.com/backend-api/ps/mcp`. That is the whole of what this
file shows: **the workspace-discovery step did not complete from this host**, and the model
turn never started.

### What the routes actually answered, and from where

This is deliberately narrow. "The model backend is down" is a claim these measurements do not
support, and it is written down here so nobody repeats it:

| Route | Measured from | Result |
| --- | --- | --- |
| `chatgpt.com` site (existing ChatGPT path) | the host | reaches the site |
| workspace discovery (`/backend-api/ps/…`) | the host | **451** |
| model entry point, GET with no credentials | the host | **405** (method rejected) |
| `chatgpt.com/backend-api/me`, plain `curl` | this agent's sandbox | `000` after a 10 s timeout |
| `api.openai.com/v1/models`, no credentials | this agent's sandbox | `000` after a 10 s timeout |
| `example.com` | this agent's sandbox | `200` |

So the two vantage points disagree, and that is the interesting fact rather than a nuisance: the
host can reach the site and gets a definite status from the model entry, while this sandbox gets
nothing at all from the same names. The `000` rows describe the sandbox's egress, not the machine
and not the service. A 451 on discovery and a 405 on the entry point are *answers*; treating them
as "no network" would have been the wrong conclusion to draw from the same evidence.

The sandbox is also not a clean vantage point for another reason: it is not where a real run
would be launched from, and its network path is not the host's.

**What remains unproven.** Whether a model reading "brisk" passes `--wpm 200`, and whether its
narration is followable. The first needs a real, authorized model entry point that completes
workspace discovery — not merely a reachable hostname — and the evidence has to name which
route it went through, because these routes answer differently. The second needs a person; see
below.

**Not repeated.** No further failed rounds were run to "confirm" the failure. One transcript is
enough to show where it stopped, and repeating it spends a submission to learn nothing.

### To close it

The story script now says which agent it runs, because the first version of this section
gave a command that did not do what it said: the script built its own stand-in and passed it
as `CODEX_BIN`, so a real binary named on the command line was ignored, three films were
produced, and the run exited 0. A supervisor found it by pointing `CODEX_BIN` at a probe that
records calls and exits immediately: the probe was never called.

```
# the mechanics, no model, no account
node test/film-story.mjs                      # or: --agent stand-in

# a real model, through the CLI you name
HYPERMAKER_CHROME=/path/to/chrome \
CODEX_BIN=/path/to/codex node test/film-story.mjs --agent real
```

`--agent real` refuses to start without `CODEX_BIN`, refuses a `CODEX_BIN` that points at this
repository's stand-in, and records both the agent and the per-card agent transcripts in
`receipt.json`, so a receipt cannot be read as the other kind of run. A bare `--agent` with no
value is a usage error rather than the default branch: it used to be indistinguishable from
no flag at all and quietly ran the stand-in, which is the one thing somebody writing `--agent`
was not asking for. An exported `CODEX_BIN`
with no `--agent` flag is reported as ignored rather than silently unused. Whichever entry is
used, record **which route** the model went through: the table above shows that these routes
answer very differently, and "a model ran" is not the same claim as "discovery succeeded".

The evidence to keep: the narration card's `codex.jsonl` (did the model pass `--wpm`?), the
take's `timeline.json` (`pace.askedWpm` against `pace.wpm`), and a person's answer on the
listening sheet. The mechanics can be rehearsed with no model using
`test/film-story.mjs`'s stand-in agent, which is what the suite already covers.

## The model route, re-checked 2026-11-28 (later the same day)

Asked to judge whether a supported route existed before promising a film with real model
participation, rather than assuming. **One** probe was spent; it reproduced the earlier failure
exactly, so no further rounds were run to "confirm" it.

| What was checked | Result |
| --- | --- |
| `codex` on `PATH` | **not present** (the binary is installed, just not exposed there) |
| the installed binary | `~/.codex/packages/app-server-daemon/current/codex`, `codex-cli 0.172.0`, `exec` subcommand present |
| `codex exec --json 'Reply with the single word: ready'` | **exit 124 after 180 s**; `workspace routing discovery timed out`, then `failed to refresh available models: request timed out` |
| a local runtime as an alternative | no configured local model runtime was available on the validation machine |

We did not find a working, supported real-model route on this host. This probe timed out at discovery, consistent with the earlier record; it did not establish the cause or test another authorized provider.
What follows from it: the half of the request that asks for "a film in which a real model takes
part" cannot be delivered here, and no receipt may claim it. The other half - a short film a
person composes from two of their own materials, where both acts read at ordinary speed - is
delivered and measured without a model, and its receipts name the model-free path explicitly
(`test/story-engine-voice.mjs`, `test/story-replace-material.mjs`).

This is a fact about **this host**, not about the product: `server/codex.mjs` matches the real
binary's contract and the route has worked before (2026-11-27). It is worth re-checking on a host
where discovery completes; the receipt has to name which route it went through, because the
routes answer very differently.
