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

Both files were parse-checked (`node --check`) before the arms were run and after each edit, and
`node --test` on the four browser-free files that hold or touch this change ran **29 pass, 0 fail**
(`core`, `html-syntax`, `own-material`, `docs`, `workspace`, `registry`; `docs` alone is 10/10).

**What is still not run.** The browser case `double-click creates a card…` in
`test/e2e.test.mjs` now reads both shapes (`undefined` and `null`), and that edit has **not been
executed in a browser**: this host runs one browser at a time and the slot was held by another
project's job for the whole round. The same six arms are covered browser-free above; the browser
pass is a missing run, not a passing one.

## What is not claimed

- **No clean full round.** The browser-free half of the suite ran 181 cases: 169 pass, 0 fail,
  12 skipped. The files that read the press or the card's HTML are green (`e2e` 10/10,
  `versions` 11/11, `docs` 10/10, plus `revision`, `stop-ui`, `draft-link`). Three browser/render
  cases (`canvas-publish-checks` ×2, `captions`) fail on this host with `ECONNREFUSED` against their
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
as an expectation. Both command blocks above, and the replay command, were run from a fresh clone of
the public repository in a scratch directory - not from the worktree the change was written in:

```text
$ git -c credential.helper= ls-remote git@github.com:ZisIsNotZis/hypermaker.git refs/heads/master
1f57664ade6ea651f49e4f0b7afb7abe6936b57a	refs/heads/master

$ git cat-file -e 8a57732^{commit} && git -c credential.helper= log --oneline -1 8a57732
8a57732 Say why the receipt always lags the page that carries it

$ node --test --test-concurrency=1 --test-name-pattern='double-click creates a card' test/e2e.test.mjs
✔ double-click creates a card, typing persists, and Generate produces an artifact (678.91 ms)
ℹ pass 1
ℹ fail 0
```

The `1f57664` line is history: that was the tip on that day. A later reader will see a newer value,
which is why the command is shown without one.

