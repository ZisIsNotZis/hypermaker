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
