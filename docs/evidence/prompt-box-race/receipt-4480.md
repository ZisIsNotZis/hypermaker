# #4480 — the one unexplained red, resolved

**What it was:** `two takes get different version numbers, and the canvas survives the render`
read `keptTitle` as `asked for: first take` where it expected `asked for: second take`.

**Verdict:** a real page defect, not a test artefact and not something this round introduced.
A `/api/workspace` repaint issued *before* a person's edit and delivered *after* it put the
old words back in the prompt box; the next Generate sent them; the run was recorded as asked
for an instruction it never had. That is the only state that produces the recorded value, and
it is reproduced on the published page below.

---

## 1. It is not deterministic here, and that is part of the finding

| run | shape | result |
|---|---|---|
| 3 isolated | `--test-name-pattern='two takes get different version numbers'` | **3/3 pass**, 2.4–2.6 s |
| 1 × four files | `versions` + `revision` + `stop-ui` + `draft-link`, `--test-concurrency=1` | **15/15 pass**, 13.9 s |
| 24 repeats | same isolated command, 24 times | **0/24 red**, 2.4–2.7 s each |

Those repeats wrote their own scratch logs in the worktree (`case-4480-*-run{1,2,3}.log`,
`four-4480-*.log`, `hunt-4480-*`). They are not in this commit; what is committed is listed
under *What is in this directory* at the end.

Every run began and ended with a line-by-line `ps` showing zero `chrome-headless-shell`
(not `grep -c`). One browser at a time throughout.

## 2. Not introduced between `3778d82` and `aa70764` — a blob fact, not a rerun

```
versions.test.mjs 153ac47c…  identical at 62afa81, 1f57664, 3778d82, aa70764
public/index.html 9c7fb8fe…  identical at 3778d82, aa70764
server/index.mjs  2348cb25…  identical at 3778d82, aa70764
```

So ancestor comparison needs no extra browser run.

## 3. Mechanism, measured both ways

`generate()` sends `ta.value`; `sync()` rewrites `ta.value` from the record whenever the box is
not focused. So the only way the second take can be recorded as `first take` is a repaint that
snapshots the record *before* the edit and lands *after* it.

Probe `probe-race.mjs` does exactly that and nothing else: the snapshot is fetched by the
browser before the edit, then applied through the page's own `apply()` after it. No page
patching; the box is rewritten by `sync()` as it would be in the real failure.

**On the published page (`race-prefix-hold.json`):**

```
after late apply   box: "first take"     (the person's words were reverted)
presses            ["…first take", "…first take"]
after restore      keptTitle: "asked for: first take"   ← the recorded red, verbatim
```

**With the fix (`race-postfix-hold.json`):**

```
after late apply   box: "second take"    (kept)
presses            ["…first take", "…second take"]
after restore      keptTitle: "asked for: second take"
```

Control in both arms (`race-prefix-none.json`, `race-postfix-none.json`): nothing replayed,
both green — so the probe's own machinery is not what moves the value. And re-fetching the
*current* state and applying it late changes nothing (that arm's `replay-fresh.json`, scratch
and not committed), which pins the variable to **when the snapshot was asked for**, not when
it was applied.

**Two probes were thrown away rather than cited**, because they produced reds of their own
making, so neither is in this commit: `probe-clobber.test.mjs` (an accessor installed on the
textarea broke Playwright's `fill`, so both arms sent the old words) and an early
`probe-stale.test.mjs` (it armed after completion, so it only ever captured post-edit
snapshots). Neither is used as evidence.

## 4. The fix

`public/index.html`, 24 changed lines, one behavioural condition:

- `load()` stamps each snapshot with the time it was requested.
- Each card remembers what its person typed and when (`noteTyped` in `input`/`blur`).
- `sync()`: a snapshot older than the person's last edit may not overwrite their words, and
  repairs a box a stale snapshot already rewrote.

Server untouched. The pre-fix page is committed beside this file as
`index.before-fix.html` — sha256 `8c1f1418…`, byte-identical to `aa70764:public/index.html`,
so a reader can recompute it from published history rather than trusting this paragraph. The
post-fix page is `public/index.html`, sha256 `08e2639d…`.

## 5. A guard that really goes red

Seat: **inside** the existing case, at its end. A new `test(...)` would raise the declared
total from 232, which `test/docs.test.mjs` pins.

- On the fix: **pass** (`guard-inline-fixed.log`).
- Revert only the one condition: **fails on its own assertion** —
  `actual: 'first take'`, `expected: 'a fourth thought'` (`guard-inline-reverted.log`);
  the file was then restored byte-identically (`08e2639d…` ×2).
- Declared cases: **232 → 232**. `assert.` in `versions.test.mjs`: 96 → 99.

## 6. Regression

```
versions + revision + stop-ui + draft-link + docs + html-syntax
  29 tests, 29 pass, 0 fail   (scratch log; not committed)
```

`docs` also re-checked after the CHANGELOG edit: 10/10.

**One red outside that sweep, named rather than buried:** `test/scenes-canvas.test.mjs`
fails here after 247 s because its `titlecard` node never settles — the host hang this
repo already documents, at the same duration. It is not on the prompt-box path, but it is
not a green run either. That scratch log is not committed.

## 7. Changed files

```
CHANGELOG.md           35 ++++---   the "left open" entry replaced with the measured account
public/index.html      24 +++++++--  the fix
test/versions.test.mjs 19 ++++++++++  the guard, inside the existing case
```

Committed on branch `candidate/registry-label`: the fix, its guard and the pre-fix page in
`0ec4147` (parent `aa70764`, which was the tip of `master` when this was written), and this
directory in the docs-only commit that follows it. Nothing was forced; `server/index.mjs` is
untouched.

## What is in this directory

Seven files are added here, beside `index.before-fix.html`, which travelled with the fix in
`0ec4147`. Every one can be read without anything outside this commit:

```
receipt-4480.md           (this file)  the account; its own sha256 is stated in CHANGELOG.md,
                                       because a file cannot contain its own hash
race-prefix-hold.json     f11a7bba…  the published page, snapshot held across the edit  → the red
race-prefix-none.json     7fb029bb…  same page, nothing replayed                        → green
race-postfix-hold.json    80ba7067…  the fixed page, same delivery                     → green
race-postfix-none.json    46f982bb…  fixed page, nothing replayed                      → green
guard-inline-fixed.log    af864e53…  the committed guard passing on the fix
guard-inline-reverted.log 02163d4f…  the committed guard failing with one condition reverted
```

The reverted-guard log was written inside the worktree, so its stack frame reads
`…/.tmp/registry-race-4424/base/test/versions.test.mjs:471`. That is the same line as
`test/versions.test.mjs:471` in this commit (`grep -n 'an older snapshot landing late'`), which
is what makes the red checkable rather than quoted. The two `.log` files are the only ones in
the tree that `.gitignore`'s `*.log` rule would otherwise drop; they were added explicitly.

**Not committed, on purpose:** the seven probe scripts that produced these JSONs, the sweep and
repeat logs, and the discarded `probe-clobber`/`probe-stale` arms. They were scaffolding for a
measurement, not something a reader reruns — the guard in `test/versions.test.mjs` is the part
that repeats, and it ships with the fix.
