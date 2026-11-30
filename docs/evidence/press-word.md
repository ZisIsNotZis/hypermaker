# A new card's press names one act, and does not change its mind

A supervisor reloaded the canvas on a throttled connection and watched a brand-new text card read
**Generate** and then become **Make** under the pointer. Both words described the same press: the
card did not know which act it performed until `/api/registry` answered, and a card painted before
that answer fell back to `Generate` - the press that spends a model.

## What was measured

The page's own registry request was **held back** and released on command. Nothing was mocked: the
response that finally arrives is the server's own, and the readings below are the same button
before and after it landed. One browser, one canvas, one new text card on the default method.

| reading | when | button word | method | record says `builtin` | registry arrived |
|---|---|---|---|---|---|
| 1 | t = 338.1 ms | `Generate` | `plain` | `plain` | no |
| 2 | t = 452.1 ms | `Make` | `plain` | `plain` | yes |

`plain` is run by the server (it writes the person's own words, with no model), so **reading 1 was
the wrong word about money**, and it was the only word on screen for 114 ms. The record already
said `plain` at both readings; only the page's word had to wait for a second request.

## The fix, in two sentences

The server puts the registry's verdict on each card as `builtin`, derived on every read and never
written to disk, so an installed binary appearing or a method being renamed cannot leave a stale
word behind. The canvas reads that field first and the method list second, and shows **nothing**
when neither knows - an unknown act is not named and its press is not offered, instead of being
guessed and corrected.

## Reproducing it

From a checkout that contains this page:

```sh
TMPDIR=$(mktemp -d /var/tmp/hypermaker-press-XXXX)
HYPERMAKER_CHROME=$HOME/.cache/hypermaker-chrome/chrome-headless-shell-linux64/chrome-headless-shell \
TMPDIR=$TMPDIR node --test --test-concurrency=1 --test-name-pattern='double-click creates a card' test/e2e.test.mjs
```

The case delays `**/api/registry` with `page.route`, reads the press **before** releasing it, asserts
the record carries the answer, strips the field the way an older server would and asserts silence,
then releases and asserts the word never changes. It prints one line per assertion, so a failure
names the reading that disagreed.

## The controls, and one that was thrown away

Each control was checked to fail on the intended assertion and to pass again when restored:

| control | what changed | the failure it produced |
|---|---|---|
| B | the **exact published page** with the new server | `press reads "Generate", and text/plain is run by the server` |
| C | the page guesses first and consults the record after | the same message |
| D | an unknown act filled in with `Generate` | `an unknown act is not named` (`'Generate' !== ''`) |
| A2 | the record ignored, the list alone consulted | `'' !== 'Make'` - weaker than B: the list had not arrived yet, so the word was empty rather than wrong |

The **first** attempt at control A was invalid and was thrown away. A careless edit left a stray
brace, the page did not parse, and the case failed at the card count instead of at the word -
which would have "proved" the guard works while it proved nothing. `node --check` on the script
extracted from `public/index.html` is what caught it, and every control since was checked that
way before being run. Control B is the one to cite: it is the published page, unmodified.

## The branch the controls skipped, and what it cost

Control D above stripped the field with `delete`, which leaves `undefined` - the shape an older
server produces - and so it never touched `null`. The server's answer for a card whose method
nothing in the registry can resolve is `null`, and `public/index.html` read it with

```js
if (n.builtin !== undefined) return n.builtin ? 'Make' : 'Generate';
```

which treats `null` as "not built in" and names `Generate` - the press that spends a model - and
offers it. So one of the two answers the record can give was still guessed, and the guard said it
was not. The lesson is the same one the discarded control taught, one level down: a control has to
sit on the value the code actually receives, not on a neighbouring shape of it.

**Is that branch reachable?** Yes, through the ordinary entry, and it was measured rather than
argued:

| step | what was done | what came back |
|---|---|---|
| open | a workspace file naming `method: "two-act-old"`, opened with `POST /api/workspace` | card 1: `{"method":"two-act-old","builtin":null,"status":"draft"}`, and the registry for `text` was `["llm","plain","two-act"]` - it does not contain that method |
| patch | `POST /api/node` with `method: "gone"` | `builtin: null` |
| patch | the same card with `method: "llm"` | `builtin: false` |

A workspace file is plain text people are invited to read, and `types/*/methods/*.mjs` is where a
method can appear or disappear, so neither step needs a hand-written API call. A card left over
from a build whose registry had a method this one does not is exactly the shape.

**The fix keeps three answers apart, on both sides of the request.** The server now returns a
string for a method it runs, `false` for a method that spends a model, and `null` only when
`methodFor` finds nothing to ask about - a resolved method with no `builtin` key is `false`, not
"unknown". The page reads `null` as unknown (no name, no press offered), `undefined` as an older
record that the method list may still answer, and a method the list does not contain as unknown
too, instead of as "not built in". `null` and a missing field are therefore *not* treated as the
same thing, which is the sentence a reader needs in order not to assume both are covered.

**Both guards are checked to go red on the intended assertion.** Neither is in a new case: the
declared total stays 232.

| guard | where | red arm, run | green arm |
|---|---|---|---|
| the page's word | `test/html-syntax.test.mjs`, inside `canvas keeps the promised interaction hooks` | restoring the published line makes `a method this build cannot resolve reads "Generate", expected null` fail | six arms pass: named method → `Make`, agent method → `Generate`, `null` → nothing, older record with the list's answer → the list's word, older record without it → nothing, `null` with a list in flight → still nothing |
| the record's answer | `test/own-material.test.mjs`, inside `a person's own file becomes a card whose bytes are theirs` | restoring `methodFor(...)?.builtin ?? null` makes `a method that spends a model says false, not unknown` fail | supplied card → `null`, server-run card → `"plain"`, after `llm` → `false`, after an unregistered method → `null` |

Both files were parse-checked (`node --check`) before the arms were run and after each edit. The
browser-free files that hold or touch this change were then run as one command, and it printed
**29 tests, 29 pass, 0 fail**:

```sh
node --test --test-concurrency=1 test/core.test.mjs test/html-syntax.test.mjs \
  test/own-material.test.mjs test/docs.test.mjs test/workspace.test.mjs
```

Per file, from separate runs, so the sum can be checked against the line above: `core` 4,
`html-syntax` 4, `own-material` 4, `docs` 10, `workspace` 7 - 29. (An earlier version of this
sentence said "four" files and then named six, one of which, `test/registry.test.mjs`, has never
existed in this repository; the five files above are the ones that were actually run.)

**What the browser ran, and what it did not.** The browser case `double-click creates a card…` in
`test/e2e.test.mjs` now reads both shapes (`undefined` and `null`). It has since been executed in a
real browser (headless Chrome 149, the published bytes), and it **passed in 3.39 s** once two fixed
sleeps in the case were replaced by waits - see the receipt at the foot of this page, which prints
the failing reading as well as the passing one. What that buys and what it does not:

- It proves the six arms the page's guard is about, on the exact page bytes published as `3778d82`,
  in a browser: the press names the method's act before the list lands, an unknown act is not named
  in either shape, and the word does not change when the list arrives.
- With the same waits, the whole `test/e2e.test.mjs` file is green here: **10 tests, 10 pass, 0 fail,
  0 skipped, 36.3 s**. Before the waits it was 8/10 - the two other failures were the same fixed
  150 ms, in two cases that add a card by double-click and then read ids out of `.card` with
  `evaluateAll`, which does not wait the way a locator does. Both now use one helper that waits for
  the card count, and both pass.
- It does **not** prove a clean full round of the suite. Other files still carry reds this change did
  not cause and does not touch (`canvas-publish-checks`, `captions`, `scenes-canvas`, and one case in
  `versions`), listed below under "What is not claimed" and kept apart from this file's result.
- The suite total is unchanged. No case was added - the helper is a function, not a `test(...)` - so
  the 232 declared cases still stand.

## What is not claimed

- **No clean full round.** The browser-free half of the suite ran 181 cases: 169 pass, 0 fail,
  12 skipped. "Green" needs saying exactly for the files that read the press or the card's HTML,
  because without a browser they do not pass - they skip: `e2e` 0 pass / 10 skipped, `versions`
  8 pass / 3 skipped, `revision` 0/1, `stop-ui` 0/2, `draft-link` 0/1, `docs` 10 pass. Nothing in
  that group failed, and the skips are the cases that need the browser the round did not have. With
  the browser, `e2e` is 10/10 (above) and those same four files give **14 pass, 1 fail**. The one red
  is `two takes get different version numbers, and the canvas survives the render`, which reads
  `keptTitle` as `asked for: first take` where it expects `asked for: second take`. It is not on the
  press-word path, it is not caused by this change (nothing here touches versions or kept takes),
  and it is left open rather than explained away. Three browser/render cases
  (`canvas-publish-checks` ×2, `captions`) fail on this host with `ECONNREFUSED` against their
  own fixture server, which dies of an unhandled `write EPIPE` while a film renders; the
  **unmodified published commit fails identically**, and Remotion renders standalone in 7.9 s. That
  is the environment, not this change - but it is not a green run, and the release evidence is
  still the clean round on `a1e0bec`.
- `scenes-canvas` fails here too, and fails the same way on the published commit: it clears the
  `Make` assertion this change is about and then hangs for 247 s rendering a `titlecard` picture.
  Named separately so that its red is not mistaken for a verdict on the press word.
- **The guard is inside an existing case, not a new file.** A new `test(...)` would raise the
  declared total from 232 to 234, and `test/docs.test.mjs` records why that matters: the suite
  total is pinned to a receipt that actually ran. There is no clean 234-case round to pin here.
- **No human looked at this.** The claim is about a word on a button, read by a script; nothing was
  judged by eye.

## Receipt

This entry was fast-forwarded onto `master` from the published commit `8a57732`, which was the
remote tip when the change was made. The push was gated on that: both `ls-remote` reads returned
`8a57732` before the push, and the push reported `8a57732..<the new commit>`, so this is a
fast-forward and no history was rewritten. Run it yourself rather than trusting a number written
here:

```sh
git -c credential.helper= ls-remote git@github.com:ZisIsNotZis/hypermaker.git refs/heads/master
```

The tip moves with every merge, so this page states no expected SHA for that command - the value it
prints is whatever master is when you run it. What does not move is the commit this page's claim
was measured against, and a full clone can always resolve it:

```sh
git cat-file -e 8a57732^{commit} && git -c credential.helper= log --oneline -1 8a57732
```

What this page printed when it was written, copied from the terminal as output rather than offered
as an expectation. Both command blocks above were run from a fresh clone of the public repository in
a scratch directory - not from the worktree the change was written in:

```text
$ git -c credential.helper= ls-remote git@github.com:ZisIsNotZis/hypermaker.git refs/heads/master
1f57664ade6ea651f49e4f0b7afb7abe6936b57a	refs/heads/master

$ git cat-file -e 8a57732^{commit} && git -c credential.helper= log --oneline -1 8a57732
8a57732 Say why the receipt always lags the page that carries it
```

The `1f57664` line is history: that was the tip on that day. A later reader will see a newer value,
which is why the command is shown without one.


## The browser run on the published bytes, and the receipt that was wrong about which case it ran

### The 678.91 ms line was a different case

An earlier version of this page printed, under the clone receipt, a passing browser run:

```text
✔ double-click creates a card, typing persists, and Generate produces an artifact (678.91 ms)
```

That reading is real, but it is **not a reading of the case on this page**. It was taken on commit
`62afa81`, whose `test/e2e.test.mjs` is blob `0a412344ba85d62cc43c29417bb971b98398a1d7` (the same
blob as `1f57664` and `8a57732`). That blob strips `builtin` with `delete` alone, so it reads the
`undefined` shape and never the `null` one: the `null` arm this page is about does not exist in it
(`grep -c 'undefined", "null'` = **0**, and `delete state.nodes[cardId].builtin` is there on line
111). The published `3778d82` carries a different test file, blob
`e9a9744a44f07b6823f71e24a4b681393e13a502`, where that count is **1**. Printing the old number under
the new case's name invites a reader to conclude that the `null` arm passed in a browser on the day
this page was written. It had not: that arm had never been run in a browser until the session below.

### It failed first, and that reading is kept

Headless Chrome 149 (`chrome-headless-shell`, 189,799,648 B), one browser at a time, on the
published commit `3778d82` with a clean tree. The case **as published failed**:

```text
$ HYPERMAKER_CHROME=…/chrome-headless-shell node --test --test-concurrency=1 \
    --test-name-pattern='double-click creates a card' test/e2e.test.mjs
✖ double-click creates a card, typing persists, and Generate produces an artifact (1015.18954ms)
ℹ pass 0
ℹ fail 1

  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  0 !== 1

      at TestContext.<anonymous> (…/test/e2e.test.mjs:72:10)
```

Line 72 is `assert.equal(await page.locator(".card").count(), 1)`, immediately after
`await page.mouse.dblclick(150, 150); await page.waitForTimeout(150);`. The card does arrive - a probe
on the same bytes found the first `.card` at **392-478 ms** across six trials - so the case was
failing on its own stopwatch, not on a card. **The pre-change commit `62afa81` fails identically**,
at the same line with the same `0 !== 1`, which is what rules this change out as the cause.

The 150 ms is a bet on how fast the page can round-trip to the server, and this host loses it: every
request issued from inside the page cost **126-203 ms** (`/api/registry`, `/`, and `POST /api/node`
measured), while Node's own `fetch` to the same server took **1-16 ms**. A bare 20-line HTTP server
answering `{}` measured the same way from the same browser cost **126-158 ms**, so the toll belongs
to this host's browser and not to this app. Two waits in the case were replaced, and only those two;
no assertion was weakened and none was removed:

- after the double-click, wait for the card:
  `waitForFunction(() => document.querySelector(".card"), null, { timeout: 15000 })` instead of
  `waitForTimeout(150)`;
- before the artifact assertion, wait for the preview text itself. The old wait short-circuited -
  `document.querySelector(".preview pre")?.textContent.includes("loading")` is `undefined` when no
  `<pre>` is painted yet, so `!undefined` is `true` and the wait returned at once - and the next line
  read `loading...`. With the wait on the text, the same assertion reads `程序员小明：热爱编程。`

With those two waits, on the same published bytes:

```text
✔ double-click creates a card, typing persists, and Generate produces an artifact (3389.68855ms)
ℹ tests 1
ℹ pass 1
ℹ fail 0
```

### The case is checked to go red on the assertion it is quoted for

Restoring only the page's old line - `if (n.builtin !== undefined) return n.builtin ? 'Make' :
'Generate'` - and changing nothing else made the same run fail at the `null` arm and name it:

```text
✖ double-click creates a card, typing persists, and Generate produces an artifact (1764.950686ms)
  AssertionError [ERR_ASSERTION]: an unknown act is not named when the record says null
    actual: 'Generate',
    expected: ''
```

The page was restored afterwards and checked byte-for-byte against `3778d82:public/index.html`
(`git hash-object public/index.html` matched the committed blob), so the passing run above is the
published page rather than a modified one.



**What this does not say.** It is one case file, in one browser, on one host. That whole file is
green (10/10, above), but the suite is not: `versions`, `revision`, `stop-ui` and `draft-link` give
14 pass and 1 fail with the browser, and the browser/render cases named above still fail the way they
fail on the published commit. Nothing was added to the suite, so the declared 232 cases and the
release evidence on `a1e0bec` are unchanged. No human listened to or watched this; the claim is still
about a word on a button, read by a script.

## Push receipts

Copied from the terminal, with the date it was read. This section always lags the page that carries
it by one push - recording a receipt is itself a commit, and its output can only be written down
next time - so the last SHA here is older than the tip by design. Nothing above asks a reader to
compare a number with these lines.

```text
2026-11-30 21:44 +0800  git -c credential.helper= ls-remote git@github.com:ZisIsNotZis/hypermaker.git refs/heads/master
3778d82cd2fac8fca720505c40c11a08764bd4c4	refs/heads/master

2026-11-30 21:51 +0800  git push git@github.com:ZisIsNotZis/hypermaker.git 17f4f58:refs/heads/master  (after that ls-remote read 3778d82, the new commit's parent)
   3778d82..17f4f58  17f4f5804eccd93ab06ded51ab201752b9db9f94 -> master

2026-11-30 21:52 +0800  git -c credential.helper= ls-remote git@github.com:ZisIsNotZis/hypermaker.git refs/heads/master
17f4f5804eccd93ab06ded51ab201752b9db9f94	refs/heads/master
```

That push moved three files and no product code: `git rev-parse 17f4f58:public/index.html` and
`…:server/index.mjs` both equal their `3778d82` blobs, which is why the browser run above still
describes the bytes a reader gets today. It records the waits in `test/e2e.test.mjs`, this page, and
the changelog entry.
