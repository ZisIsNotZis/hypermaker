# Changelog

## Unreleased — the films the evidence pages hash are in the tree, so the exemption that excused them is gone

The id guard had one exemption it described as safe: `DELIVERED`, a list of pages printing the
sha256 of a film a reader was handed and no clone could hold. Its stated reason was that the list
"avoids this by being checkable". **That was false, and the arm that showed it is the whole entry.**
A page put into `DELIVERED` had to print the digest it named - which the same edit could arrange -
and had to not be a committed blob's digest, which is trivially true of hexadecimal nobody ever
committed. So `DELIVERED` excused any invented digest, and it was also a way *out* of the guard:

| edit, on a page that prints ids | old structure | new structure |
| --- | --- | --- |
| fabricated digest on `press-word.md` (judged) | red | red |
| fabricated digest on `captions-only.md` (exempt) | **10 pass / 0 fail** | red |
| fabricated digest on `three-take-delivery.md` (exempt) | **10 pass / 0 fail** | red |
| `press-word.md` moved out of `ID_SCAN` into `DELIVERED` | **10 pass / 0 fail** | red |

This is the same shape as the `UNREAD` escape closed on 2026-12-01: an exemption that makes no fact
about the tree, so nothing could tell an honest gap from a page quietly demoted to get it green.

- **The four films are committed**, so the hole is shut rather than counted. `captions-only/first.mp4`,
  `three-act-story/first.mp4`, `three-act-story/short.mp4` and `three-take-delivery/film-v2.mp4` now
  sit under `docs/evidence/<page>/`, with the sha256 verified on both sides of the copy. The five
  films (the recut with it) add **586 KiB**; `docs/evidence/` held **1.30 MiB** of media before and
  **2.52 MiB** after - `git ls-tree -r -l <commit> -- docs/evidence` sums the size column.
  A committed mp4 is a blob like
  any other, so the guard's existing digest rule confirms them and **no third rule was needed** - the
  same finding that closed the media-digest question a round earlier.
- **"Roughly 500 KB" and "1.7 MB" were estimates, and the first version of this entry published
  them next to a measured digest.** They were written from the copies in hand rather than from the
  tree, and a reader cannot tell a rough number from a measured one when they stand in the same
  sentence. No review caught them: I measured the tree while preparing this delivery, found the
  figures disagreed, and corrected them - the way a fabricated digest reads exactly like a citation
  until someone recomputes it. So the figures above are what the tree sums to, the sentence names
  the command that produces them, and the correction is its own commit rather than a silent edit: an
  estimate in prose belongs in the same class of defect as an id nobody can resolve, because what
  makes both bad is that a reader has no way to check one.
- **So `DELIVERED` is empty and asserted empty**, and the three pages are judged by the same rule as
  every other page. `DELIVERED` had no other exemption assertion to fall back on, and an empty map
  makes its loop vacuous, so the emptiness is what keeps the closure from being undone by one entry.
- The guard refused the half-done version, in its own words: with the bytes committed but the
  exemption still there it red on `DELIVERED calls bfd3ebf8… unconfirmable, but it is the sha256 of a
  committed blob`. The list edit came after.
- **A page's present-tense claim about its own screenshots was false.** `captions-only.md` said
  "Screenshots in the evidence directory show the first cut and the restored card"; no such directory
  existed in any commit, and the files were only in an ignored `.tmp/` run directory. The four shots
  are committed beside the page, and the sentence now names them and says what each shows -
  including that the restored canvas keeps the recut picture on the act II card, because **kept v1**
  restores the film and not the cards.
- Two more citations pointed at run outputs as if they were kept: `three-act-story.md` cited four
  `.tmp/verify-*/receipt.json` and a `novice-canvas/evidence/` directory, and `three-take-delivery.md`
  cited `.tmp/three-take-replay/receipt.json` and `delivery/film-v2.mp4`. Those receipts no longer
  exist on this host either. Each sentence now says the replay *writes* those names under `STORY_OUT`
  and names the committed file a clone does hold.
- **A blanket "every cited path exists" check is deliberately not added.** Measured on a clean
  checkout: 352 path-like citations, 24 unresolvable, and most of those are *true sentences about an
  absent path* - `test/registry.test.mjs` "has never existed in this repository", a rename sentence,
  files "inside the attempt directory", `.tmp/` outputs. A guard keyed on existence would red on true
  prose, the same trap as a duplicate check keyed on `(page, token)`. What was fixed is the sentences
  that were false, not the shape of the docs.

Evidence: [`docs/evidence/docs-id-guard/arms-restated.txt`](docs/evidence/docs-id-guard/arms-restated.txt)
holds both structures' arms and their verbatim messages, and
[`owning-the-list.md`](docs/evidence/docs-id-guard/owning-the-list.md) states the corrected limit -
in particular that the sentence "a page moved into `DELIVERED` cannot stand for a page with readable
ids" was wrong in both halves and is now replaced by what was measured.

`node --test test/docs.test.mjs` is 10 pass / 0 fail before and after, with no new `test(...)`
declaration; the full suite is 232 declared / 178 pass / 54 skipped / 0 fail.

Nothing about the voice or the films' audio was touched, so the negative result a reader deciding
whether to accept those pages still needs stands unchanged: both narrated samples recognize at
**WER 0.30**, and no listening session has been run on them.

## Unreleased — a new card's press names one act, and does not change its mind

A supervisor reloaded the canvas on a throttled connection and watched a brand-new text card read
**Generate** and then become **Make** under the pointer. Both words described the same press; the
card simply did not know which one applied. The word came from `/api/registry`, a second request
that lands after the card is painted, so a card drawn in between fell back to `Generate` - the press
that spends a model - and corrected itself when the list arrived. Measured in a real browser with
the *real* registry response held back (only its arrival timed, nothing mocked): one card, one
method, `Generate` at 338 ms and `Make` at 452 ms. The failure is quiet in the worst way: the first
word is about money, and a fast reader can press it.

- The server now answers the question with the card. `view()` puts the registry's own verdict on
each node as `builtin`, derived on every read from `methodFor(type, method)?.builtin ?? null` and
never written to disk, so an installed binary appearing or a method being renamed cannot leave a
stale word in the workspace.
- The canvas reads that field first and the method list second, and returns **nothing** when neither
knows - a page from this build talking to an older server while the list is still in flight. Silence
is the point: an unknown act is not named and its press is not offered, rather than guessed and
corrected. One helper paints the word (`paintPress`), used by the first paint, the method list
arriving, and every later sync, so the three paths cannot disagree again; the empty card's sentence
("write a prompt and press …") and the `next … uses` line read the same helper.
- The guard went into the existing case `double-click creates a card…` in `test/e2e.test.mjs` rather
than a new file. A new `test(...)` raises the declared suite total from 232 to 234, and
`test/docs.test.mjs` records why that matters: *"a guard is a check on the prose, not a case
someone wrote, and the suite total is pinned to a 232/232 receipt."* There is no clean 234-case
round to pin, so the check rides inside a case that already had a page and a card. It delays
`/api/registry` with `page.route`, reads the press **before** the list is released, asserts the
record carries the answer, strips the field the way an older server would and asserts silence, then
releases and asserts the word does not change.
- Three negative controls, each red on the intended assertion and green again when restored: the
exact published page with the new server reads `"Generate"` where `text/plain` is run here; a page
that consults the record only after guessing reads the same; and a page that fills an unknown act
with `Generate` fails *an unknown act is not named* (`'Generate' !== ''`). A first attempt at the
first control was **invalid and was thrown away** - a careless edit left a stray brace, the page
did not parse, and the case failed at the card count instead of at the word. `node --check` on the
extracted script is what caught it, and every control since was checked that way first.
- **The fourth control did not cover what it was cited for, and the branch it skipped was real.**
Control D stripped `builtin` with `delete`, which only produces `undefined` (an older server's
shape); the server's answer for a card whose method nothing can resolve is `null`, and the page
read `null` as "not built in" - naming `Generate`, the press that spends a model, and offering it.
It is reachable through the ordinary entry (a workspace file naming a method this build's registry
does not have; measured: `POST /api/workspace` returned `builtin: null`), so it was a defect, not a
boundary. The record is now three-way - a string for a method the server runs, `false` for a method
that spends a model, `null` only when nothing resolves - and the page keeps `null` (nobody can
answer) apart from a missing field (an older record the method list may still answer). Both sides
have a guard folded into an existing counted case, each proven red on its own assertion: the page's
six arms in `test/html-syntax.test.mjs`, the record's four answers in `test/own-material.test.mjs`.
The declared total stays 232.
- **The browser case has now run - and it failed on its own stopwatch before it passed.**
  `double-click creates a card…` ran in headless Chrome 149 against the published commit `3778d82`
  with a clean tree. It failed first at `assert.equal(await page.locator(".card").count(), 1)`
  (`0 !== 1`, 1015 ms), not at a press word, because it waited a fixed 150 ms after the double-click
  and the card lands at 392-478 ms on this host. The pre-change commit `62afa81` fails the same way
  at the same line, so this change is not the cause. The 150 ms is a bet on the page's round trip
  and this host loses it: every request from inside the page cost 126-203 ms while Node's `fetch` to
  the same server took 1-16 ms, and a bare 20-line HTTP server measured from the same browser cost
  126-158 ms - the toll is the host's browser, not this app. Every wait in this file that a
  double-click gated was replaced with a wait on the count or the text the assertion is about (the
  card after the click; and the preview text, whose old `!…?.includes("loading")` short-circuited to
  `true` when no `<pre>` existed and then read `loading...`). No assertion was weakened or removed.
  With those waits the case passes in 3.39 s on the published bytes, and restoring only the page's
  old two-way line makes it fail with `an unknown act is not named when the record says null`
  (`'Generate' !== ''`). The page was then restored and hash-checked against
  `3778d82:public/index.html`.
- **The whole `e2e` file is green with the browser: 10 tests, 10 pass, 0 fail, 0 skipped, 36.3 s.**
  Before the waits it was 8/10; the other two reds were the same fixed 150 ms, in cases that add a
  card by double-click and then read ids with `evaluateAll`, which does not wait. All five
  double-click sites now use one helper that waits for the card count. Without a browser the same
  file is 0 pass / 10 skipped - so an earlier "`e2e` 10/10" in this entry was describing skips; the
  page now says which of those files skip and which pass.
- **One red was found and is now explained, with the mechanism measured.** With the browser,
  `versions`, `revision`, `stop-ui` and `draft-link` gave 14 pass / 1 fail: `two takes get
  different version numbers, and the canvas survives the render`, reading `keptTitle` as
  `asked for: first take` where it expects `asked for: second take`. Nothing in this change touched
  versions or kept takes, so it was named rather than explained away - and re-running it showed why
  it could not be settled that way. On this host it is green: 3 isolated runs, the same case in the
  four-file shape, and 24 consecutive repeats (0 red). The test file, the page and the server are
  byte-identical from `3778d82` to `aa70764` (`153ac47…`, `9c7fb8fe…`, `2348cb25…`), so it is not
  something this round introduced.
- **What the red actually was: a repaint snapshot that arrives after the person's edit.** The press
  sends the box's text (`function generate`), and `sync()` rewrites that box from the record whenever
  it is not focused. A `/api/workspace` reply issued *before* an edit and delivered *after* it
  therefore puts the old words back, the next press sends them, and the run is recorded as asked for
  something it was not - which is exactly the last-line value the red showed, with every assertion
  before it passing. Measured both ways rather than argued: on the published page, applying a
  snapshot fetched before the edit reproduces the failure verbatim (presses `[first take, first
  take]`, `keptTitle` `asked for: first take`); with the fix, the same delivery keeps `second take`
  and the press sends it. A re-fetch of the *current* state, by contrast, changes nothing - so the
  variable is when the snapshot was asked for, not when it was applied.
- **The fix is in the page, where the defect was.** A snapshot now carries the time it was
  requested, and each card remembers what its person typed and when; a snapshot older than the
  person's last edit may neither overwrite their words nor leave a stale rewrite in place. The
  server needed no change - replaying the same API sequence shows `promptUsed` correct at every step.
  One condition, reversible in one line, with the pre-fix page kept beside this entry at
  `docs/evidence/prompt-box-race/index.before-fix.html` (sha256 `8c1f1418…`, byte-identical to
  `aa70764:public/index.html`).
- **A guard that really goes red, added inside the case rather than beside it.** A new `test(...)`
  would raise the declared total from 232, and `test/docs.test.mjs` pins that number; so the check
  sits at the end of the case it belongs to. Green on the fix; with only the one condition reverted
  it fails on its own assertion (`actual: 'first take'`, `expected: 'a fourth thought'`), and the
  file was then restored byte-identically (`08e2639d…`). The 232 declared cases are unchanged, and
  `versions`+`revision`+`stop-ui`+`draft-link` are 15/15 with `docs` and `html-syntax` added for a
  29/29 sweep.
- **The measurement behind those two bullets is in the tree, with no scratch directory to expire.**
  `docs/evidence/prompt-box-race/` holds the account (`receipt-4480.md`), the race arms that
  produced those numbers (`race-prefix-hold.json` — the red, verbatim; `race-prefix-none.json`;
  and the same pair on the fixed page, `race-postfix-hold.json` and `race-postfix-none.json`),
  the guard's own runs (`guard-inline-reverted.log` red, `guard-inline-fixed.log` green), and the
  pre-fix page beside them (`index.before-fix.html`, byte-identical to `aa70764:public/index.html`).
  The reverted log's stack frame points at `test/versions.test.mjs:471`, which is the committed
  assertion, so the red is checkable rather than quoted. The probe scripts that produced the JSONs
  are deliberately not committed: the guard is the part that repeats and it ships with the fix.
  Those `.log` files fall under this file's `*.log` ignore rule and were added by explicit path.
  The digests of the files in that directory are sha256, which git does not print for you:
  `git hash-object` would give a sha1 blob id instead, a different number. Recompute any of them,
  including this receipt's own, straight from the commit with
  `git show 0cbd8a6:docs/evidence/prompt-box-race/receipt-4480.md | sha256sum` — that one prints
  `aadf246c5c357a1825d393e76f1566357cc7ca1307527a6c958bcccfd803e011` — and swap in another file
  name for the rest. The receipt's own hash is stated here rather than in the receipt because a
  file cannot contain the digest of itself. The short ids in the bullet above are not these:
  `153ac47…`, `9c7fb8fe…` and `2348cb25…` are git blob ids for the three files as they stand at
  `aa70764`, so the sha256 recipe would not reproduce them. Read those with `git rev-parse
  aa70764:test/versions.test.mjs`, `aa70764:public/index.html` and `aa70764:server/index.mjs`,
  which is also the form in which they can be compared across an ancestor range.
- **One sentence in `0ec4147`'s commit message no longer holds, and history is not rewritten to
  hide it.** That message closes: *"The probe scripts and the run logs behind the paragraphs above
  were not committed and remain only with this round's scratch evidence."* Both halves are out of
  date. The guard's two run logs are committed in `0cbd8a6`, and the scratch directory that
  sentence points at was removed after they landed. What stands in their place is the directory
  described in the bullet above — the race arms, the guard's runs and the pre-fix page, at the
  paths named there — while the probe scripts themselves are still deliberately out of the tree,
  because the guard, not the scaffold, is the part that repeats. Read `0ec4147` as what the tree
  held when it was written, and read `0cbd8a6` plus this section for what is true now.
- **Two receipts on the press-word page were wrong, and both are fixed there.**
  (1) The `678.91 ms` pass printed on that page came from `62afa81`, whose `test/e2e.test.mjs` is blob
  `0a412344ba85d62cc43c29417bb971b98398a1d7` - a test that strips `builtin` with `delete` alone and
  so reads only the `undefined` shape (`grep -c 'undefined", "null'` = 0; the published `3778d82` is
  blob `e9a9744a…`, count 1), so it could not have exercised the `null` arm this page is about. The
  page now names the blob the old number belongs to and prints the real run, red then green, with
  its control. (2) The page said "the four browser-free files" and then named six, one of which
  (`test/registry.test.mjs`) has never existed in this repository; it now lists the five files
  actually run, with a copy-pasteable command and per-file counts that sum to 29 (4+4+4+10+7).

What was run, and what it says. **The browser-free half of the suite** (37 files, everything that
never launches a browser): **169 pass, 0 fail, 12 skipped, 181 cases.** **Files that read the press
or the card's HTML**: `e2e` 10/10, `versions` 11/11, `revision`, `stop-ui`, `draft-link` all green,
`docs` 10/10 - the 232 declared cases are unchanged, because the guard went inside a case that
already existed. **The fix itself**: one card read `Generate` at 338 ms and `Make` at 452 ms before
the change (real registry response, arrival delayed only), and reads `Make` at the first paint
after it.

A clean full round was not obtained here, and none is claimed. Three browser/render cases
(`canvas-publish-checks` ×2, `captions`) fail with `ECONNREFUSED` against their own fixture
server's port, whose process dies of an unhandled `write EPIPE` while a film renders. The
**unmodified published commit fails identically** (measured, not inferred), and Remotion renders a
standalone composition in 7.9 s with libx264 encoding on its own, so this is the environment rather
than the change - but it is not a green run either, and it is not the `178 pass / 0 fail / 54
skipped` shape recorded above: nothing was skipped here, because the browser was present. Two
`first-cut` cases also failed once under load; one of them (`the canvas offers the pace…`, a 30 s
locator timeout) passed twice in a row on the candidate at ~1 s and passes on the published
commit; the other (`the film check refuses silence…`, `browser has disconnected`) fails on the
published commit too, and `scenes-canvas` - which does clear the press-word assertion this change
touches - hangs rendering a `titlecard` picture on the published commit with the same 247 s
timeout. The release evidence is still the clean round on `a1e0bec`.

- **An id printed in the documents is now checked like the promise it is.** A citation inside prose
  looks exactly like the ones that are true, so nothing checks it. This repository shipped one:
  `docs/evidence/press-word.md` listed `test/registry.test.mjs` among its files, and that path has
  never existed here. A sibling project in the same season published a tighter one - a README
  naming a commit that an amend had already removed, which is worse, because that sha did exist
  when the sentence was written. Neither is exotic; both are what citing from memory produces.
  `test/docs.test.mjs` now holds every backticked id in the reader-facing documents to one of two
  values, inside the existing link case so the declared total stays at 232: an object **reachable
  from some ref** (`git rev-list --all --objects`), or the sha256 of bytes that were committed here
  at some point. `sha:path` is judged as the command a reader runs - a reachable commit that
  actually holds that path. The rule is about values rather than wording, and that is a correction
  of my own first attempt: gating on words like `commit` and `the page` judged 11 of 42 ids, so a
  fabricated sha in a sentence that merely said "the page" passed, which is the defect in a
  different hat.
- **Reachable, not present, and the difference is a measurement, not a preference.** A commit
  amended away still answers `git rev-parse --verify` and `git cat-file -e` in the clone that made
  it, because the object survives until `gc` prunes it - while `git rev-list --all --objects` never
  lists it. An existence check therefore passes on the author's machine and fails for everyone who
  clones, which is precisely the failure a citation guard exists to catch. Digests are taken over
  the whole history's blobs rather than `HEAD` alone; a HEAD-only version would have punished an
  accurate sentence, since `index.before-fix.html` is pinned as the sha256 of `public/index.html`
  **as it stood at `aa70764`**, so the first later edit to that file would have reddened the record
  of a real measurement. Hashing history costs about 0.8 s for 1,196 blobs, paid once.
- **Four mutations, each red on this guard's own assertion and green again when restored:** a
  fabricated short commit id; a fabricated 8-character digest; a `sha:path` naming a path the commit
  does not hold; and - the one that separates this from a `rev-parse` check - an unreachable commit
  this clone still has on disk. The runs are in the tree beside the other evidence, in
  `docs/evidence/docs-id-guard/`; those `.log` files fall under this file's `*.log` ignore rule and
  were added by explicit path. What this does not do is verify a shortened digest: a prefix is
  checked against *something* committed, which is weaker than the full digest and is said so here.

Nothing about the voice was touched, so the negative result a reader deciding whether to accept
these films still needs stands unchanged: both narrated samples recognize at **WER 0.30**, and no
listening session has been run on them.

## Unreleased — the five unread evidence pages were readable, so the id guard reads them

This started as a different question: the three evidence pages that print the sha256 of a delivered
film are unchecked, and the fix looked like a third rule - "if the named file exists, compare its
sha256". Measuring first showed that rule was already there. A committed mp4 is a blob like any
other, so `trackedDigests` already holds its sha256, and a page printing one was never outside the
rule; it was on a page the guard did not read. Six mp4s are committed under `docs/evidence/`, and
the five pages holding their statements are exactly the five that had been listed as `UNREAD`. No
rule was added and no exemption was widened. The three `DELIVERED` pages - a downloaded film, never
committed - stay exempt, and their digests stay unconfirmable here.

- The five pages moved into `ID_SCAN`: 62 backticked ids, all resolving **from a clone of `master`
alone** (0 unresolvable against `git rev-list master --objects`, 1,571 objects and 896 blobs hashed).
The judged tokens went from 49 to 112 with none removed and none duplicated, and the ids themselves
produced no failure. The set change is proven as data, not asserted: every one of the old 7 is still
present, 5 were added, 0 were removed, and `new == old ∪ added`.
- **The gap was worth more than its count.** While `press-word.md` was unread, a fabricated 64-hex
sha256 appended to it left the suite at **10 pass / 0 fail**. With the page judged, the same digest
failed on *these ids are printed as things a reader can look up*. That before/after pair is in
`docs/evidence/docs-id-guard/arm-c-unread.log`, and the page was restored byte-exactly after.
- **The arms found one escape the sweep left open, and it is now closed.** Moving a page out of
`ID_SCAN` and back into `UNREAD` kept every assertion green: the lists stay disjoint, the page stays
classified, it still prints ids - **10 pass / 0 fail**. That is how a page that just failed the id
rule gets made green again. `UNREAD` is unlike `DELIVERED`: a `DELIVERED` entry makes claims a
checkout can check, while "nobody read this page" is not a fact about the tree, so no assertion can
tell an honest gap from a quiet demotion. The exemption is therefore closed rather than guarded -
`UNREAD` is asserted empty, and a page that genuinely cannot be read must extend that assertion with
its reason. Arm D now fails in the classification (a page in none of the three lists) instead of on
the old single-file assertion, and arm E fails on *UNREAD is no longer an allowed state*.
- **The receipt for the previous round was still wrong in the source, and this round made two more
sentences wrong.** `test/docs.test.mjs` still said the evidence index's ids *were judged twice*; the
loop was `new Set([...docs, "docs/evidence/README.md"])`, so the Set deduped and they were judged
once - real one round earlier, fixed by the Set, and the comment described a fault that no longer
existed. It also said the ids checked were *the same seven pages*, true when written and false after
this change. Both are corrected in the file that carries them. This slice then made its own page
false twice - the judged count, and the `UNREAD` note - and the first guard run after the sweep
caught the receipt page itself: writing the new section made it print an id, and the guard refused
to leave it unclassified. It is judged with the other pages now, which is the right answer for a page
of evidence about id resolution.

`node --test test/docs.test.mjs` is 10 pass / 0 fail; no `test(...)` was added and the declared total
is still 232. The full assessment of what remains unchecked - the `DELIVERED` digests, shortened
digests, and the sentence around a resolving id - is in `docs/evidence/docs-id-guard/owning-the-list.md`.

## Unreleased — the id guard owns its list, and every page is accounted for

The docs id guard read its scan set from another case: `docs` was the relative-link test's list, and
the guard appended `docs/evidence/README.md` to it. So its coverage was a side effect of a list kept
for a different reason. The index stood in `docs` and was appended again, so it was named twice -
but a `Set` over that list already deduped it, and the ids were judged once at the commit this
replaces. What remained was worse: with the page dropped from the set and a fabricated id added to
it, the case ran **green, exit 0**. Two of the three ways to shorten the set passed - editing the
link list alone, or the guard's own entry alone, each exited 0.

- `ID_SCAN` is now a literal in `test/docs.test.mjs`, and the link test copies it. **The judged
tokens did not change**, and that is a diff rather than a claim: both versions were instrumented to
fail with `JSON.stringify(judged)` and the arrays compared - 49 judgements over 30 distinct
`(page, token)` pairs on both sides, the same pair set, with `only-in-old=[]` and `only-in-new=[]`.
The unit is the pair, not the offset: the `CHANGELOG` section below this one pushes every id after it
to a new character offset without changing any token, and an offset diff would report that as
sixteen changes in an unchanged set.
- Every markdown page in the checkout is now classified before any id is judged: in `ID_SCAN`,
  carrying digests no clone can confirm (`DELIVERED`, checked to be printed on that page *and* to not
  be the digest of any committed blob), printed ids read by nothing here (`UNREAD`, each checked to
  print at least one), or printing no id at all, which is computed rather than listed so no list can
  be padded with blanks. A page with ids in none of them fails first, so a **new** page printing a
  fabricated id now fails on the day it is added - the old structure had no way to notice one.
- The arm that removes the index now fails in a different place, which was the point: from
  `the evidence index is not in the id guard's scan set, so ids printed there are never looked up`
  to `these pages print ids and are in none of ID_SCAN, DELIVERED or UNREAD, so whether those ids
  are judged is an accident: docs/evidence/README.md`. Keeping the tree happy by calling the page
  unread instead fails separately, on a one-line lock naming that file.
- Eleven arms against the new file: one green baseline and ten red, each on its own assertion and
  green again when restored (B duplicate, C fabricated, D dropped, D2 demoted, E empty, F1 a recorded
  digest that is not on its page, F2 an exemption hiding a digest the guard could have settled, F3 an
  unread page with no id, F4 a record of a page that is gone, H a new page printing an id). The old
  structure's D1 and D2 arms are published too, and both exit **0** - that is the measurement, not a
  passing control.
  **Three attempts were thrown away**: a first
  attempt at the exemption controls put a page in `DELIVERED` while it was already in `UNREAD`, so it
  failed on "in both lists" and never reached the check; a second used a digest that was not printed
  on its page and stopped one step early. Their logs are not published, because a red that proves a
  different assertion is how a negative control stops being one. Verbatim messages, the judged arrays
  and the old-structure arms are in `docs/evidence/docs-id-guard/owning-the-list.md` and its logs.
- Two git traps cost this slice time, both of them silent. `git checkout -- .` inside an arm script
  destroys uncommitted work - it did, twice - so an arm script snapshots its artifact outside the
  repo and restores from there. And `git worktree add` checks out a **detached** HEAD, so a commit
  made there leaves the named branch where it was, and a bundle pushed from it carries the old tip.
  The one check that catches both is `git rev-parse master` compared with what the remote reports.
- The declared total is unchanged at 232 - no `test(...)` was added. `node --test test/docs.test.mjs`
  is 10 pass / 0 fail, the same ten cases as before, and `npm test` is 178 pass / 54 skipped / 0 fail
  on the committed tree.

The limit is stated rather than papered over: five evidence pages print ids that resolve in a clean
clone and are still unread, because moving them in would change the judged set this change holds
fixed. The digests in `DELIVERED` are recorded as exemptions and can never be confirmed from a
checkout. After this slice the guard can read one page too few only if a person names that page in
`UNREAD` or records its digests in `DELIVERED` - an edit to this file that shows up in a diff.

clone and are still unread, because moving them in would change the judged set this change holds
fixed. The digests in `DELIVERED` are recorded as exemptions and can never be confirmed from a
checkout. After this slice the guard can read one page too few only if a person names that page in
`UNREAD` or records its digests in `DELIVERED` - an edit to this file that shows up in a diff.

## Unreleased — a replay page may not print an expectation it does not own

The narrated-handoff page tells a stranger how to check that the fixed replay entry really landed.
It answered that with two `ls-remote` commands and printed their expected output beside them - and
the expectation was the branch tip, `9a970f1`. A supervisor ran the page's own anonymous command
from a scratch directory and read `3df2b75`, because master had been fast-forwarded twice since the
page was written. The page was right for about an hour and wrong for every reader after that: the
defect is the same one the page had just fixed, one level up. A command's *code* was wrong before;
now its *expected result* was something nobody controls.

- The block no longer states a tip. It explains that the tip moves, runs the anonymous `ls-remote`
  with no expectation attached, and then gives the check that does not move: `git cat-file -e` and
  `git merge-base --is-ancestor` against `a1e0bec`, the commit the 232-case round actually ran on.
  `a1e0bec` is published history, so a full clone resolves it next month as well as today.
- The push receipts moved into their own dated section, quoted as output rather than offered as
  expectation. Three fast-forwards are recorded there in order, and it says plainly that only the
  newest line describes the tip.
- `test/docs.test.mjs` gained the guard, and it is the third kind of promise in that file: the shape
  of a command (assignment before the command word), the commit a page tells you to check out (it
  must contain the script you were told to run), and now the value a page tells you to expect. A
  command that queries a moving ref - `ls-remote ... refs/heads/…`, `rev-parse HEAD`, `git log -1` -
  may not carry an object id in its trailing comment; such a block must say the value moves; and the
  same block must carry a fixed-object check, or a reader who copies it has nothing to verify.
  Three negative controls were run against the real page: restoring `# 同一个 9a970f1…`, deleting the
  warning line, and deleting the two fixed-object lines each turn the suite red with its own
  message, and restoring the page turns it green again. The second control caught a draft of the
  guard that read the warning from the surrounding prose instead of from the block; the third caught
  a draft that found the fixed-object check in a *different* block than the one a reader copies.
  Both would have looked like guards while checking the wrong thing, which is worse than none: this
  file's own words for it are that a guard which fires on the correct form teaches people to delete
  guards.
- Walked as a stranger, not from this worktree: an anonymous `git clone` of the public repository
  into a scratch directory, then the page's block copied verbatim from that clone. It prints the
  current tip, resolves `a1e0bec`, and confirms the checkout descends from it.

The whole suite still declares 232 cases; this round changed two documents and one guard, and ran
it in the branch worktree: **178 pass, 0 fail, 54 skipped** - the 54 are the browser and render
cases, skipped because no Chromium is installed here. That is not the 232/232 clean round and is not
reported as one: the clean round on `a1e0bec` remains the release evidence, and this round's product
paths are unchanged from it.

## Unreleased — hand off a narrated short without losing which take is which
A captions-only handoff could be recovered by its pictures and captions. A narrated one could not:
the editor changes only the pace, so the revised cut has **the same pictures, the same captions and
the same words** as the one the author approved, and the two differ by nothing a person can see in
Compare. The route that produces that situation already worked - **Read again** on the audio card,
then **Make** on the film - and the panel was the part that let a person down.

- The film's own record now keeps the narration it froze: `soundtrack.reading` carries the measured
  words per minute and the voice identity (`espeak-ng (en-us) 1.52.0`) beside the card id and file
  it already named. The server reads those from the audio card at press time, before a later re-read
  can replace them, so the number describes *these bytes* and not the canvas afterwards.
- **Find a take by picture, caption or narration** shows that line on every row and on both compare
  panes. A cut kept before the field existed says **not recorded** and does not borrow today's
  number, and the built-in formant voice is still named as the built-in voice rather than shown as
  an upgrade.
- The film card's forward-looking line now uses the card's real button name, so a `firstcut` card
  says **next Make uses narration.wav (v2)** instead of naming a Generate it does not have.

Two products of it that a reader can check: [the narrated handoff evidence](docs/evidence/narrated-handoff.md)
with two downloadable samples, their hashes, and the receipt, and `test/story-narrated-handoff.mjs`,
which walks blank canvas → two pictures + eSpeak narration → hand off → change only the pace → re-cut
→ find by pace → download → play with the server stopped, and refuses the other take's narration as
a negative control on each export.

**The narration is measurably not clean, and the machine says so.** A supervisor decoded both
final MP4s' own audio tracks, dropped the pictures and captions, and transcribed them with a local
`faster-whisper tiny.en` at fixed settings: **7 of 10 words, WER 0.30, on both cuts**, with the same
first line misheard as "The rope stole the boat". The same recogniser scores the retained WAVs at
5/10 before they are ever encoded, so this is the voice and the wording, not the film path - and
rendering the same lines directly with the pinned eSpeak reproduces the published WAVs byte for
byte, so the export chain changed nothing. Four equal-length silence controls transcribe to nothing
with VAD on, which is what makes the score worth reporting at all. It is one recogniser and two
short sentences, so it is not a verdict on comprehension; but it does mean a slower pace must not
be described here as having made the words clear. Fixing the delivery or the voice source is the
cheaper next question than tuning the film encoder.

**What this does not settle.** Nobody has listened. The replay measures each film's own AAC track
and its agreement with the WAV it claims; that is not comprehension, and the receipt says
`humanListening: "not assessed"`. It is also one machine: no external transfer channel and no second
player device. The full run that included this walk declared 231 cases and reached 228 passing, one
environment skip and two fixture-Remotion cases that failed while starting Chromium after the host
hit its process/thread quota - the same image case passed inside that run and failed in every
narrowed re-run, which pointed at resources rather than at this change. A supervisor then re-ran
those targeted cases from a clean export of the frozen commit outside the shared command pool, and
**all three passed** in about 35 seconds - two of them the cases that had failed in the full round,
the third the image case that had passed there and only failed in the narrowed re-runs. That
supports the reading without being a full round. The clean round was then taken in a second,
unloaded environment on the same host: the frozen commit exported with `git archive`, `npm ci` from the lock file, a full Chrome and eSpeak NG, run
outside the shared command pool: **232 pass, 0 fail, 0 skip, 465 s, exit 0**. The candidate's suite
is therefore measured rather than owed. The round ran on `a1e0bec`, which is an ancestor of the
shipped branch rather than a sibling of it - what sits above it is documentation revised after the
round plus one doc guard in `test/docs.test.mjs`, with no product file changed, so the samples, the
server and the panel are byte for byte the measured ones and a clone can resolve the hash the
receipt names. What is still unmeasured is a person's judgment of the
narration - the recognition numbers and that limit are in the evidence file rather than rounded
off here.

## Unreleased — two-act captions without narration

- `firstcut` can make an MP4 with burnt captions and no audio stream from two handwritten lines and two local picture cards. Linking audio still requests the existing checked narrated cut.
- A restored film brings back its original scene record, frozen sources and composition alongside its playable MP4. Current links are unchanged.
- The [offline canvas walkthrough](docs/evidence/captions-only.md) renders, plays, changes act II and restores the first cut without a model, engine or image upload.

## Unreleased — two-act drafting and configured Codex models

The canvas no longer overrides your Codex model or effort unless you fill those settings in. A two-act draft failure distinguishes route discovery from a model/input rejection when the CLI provides that evidence, without logging raw provider diagnostics. **Write script locally** lets you keep the picture links and continue without a model.

The new `text/two-act` method takes exactly two linked PNG or JPEG cards in act order plus a short intent, attaches their frozen copies to the configured Codex CLI request, and publishes two short English voiceover lines. **Edit script locally** switches to the local `plain` method with the draft in the prompt box, so the next Make keeps a new version without another model call. The existing narration and first cut make the two scenes, and a picture swap re-cuts only the film. The [verification record](docs/evidence/two-act-script.md) separates the simulated canvas run from the real CLI attempt that did not complete workspace discovery.

## Unreleased — the narration is understood when the machine has a speech engine, measured from a published film's own track, 2026-11-28

**The open defect was that a listener could not follow the words.** A recognizer transcribed this
repository's narration as nothing at all - 0 segments, WER 1.0 on the project's own 69-word corpus -
while transcribing eSpeak on the same words at 0.043. Every signal check the project had passed that
voice, which was the lesson: they were never evidence of comprehension.

So a take can now be spoken by a real engine, and says which one. `voice/engine.mjs` discovers
eSpeak NG (`HYPERMAKER_ESPEAK`, else PATH; the library and data prefix is derived from the binary, so
an unpacked `.deb` works with no root and no second variable), and `voice/synth.mjs` dispatches to it.
The server asks for it when one is installed, so this needs no new control: press Generate and the
take speaks with the engine; the card says `voice: espeak-ng (en-us) 1.52.0 at 132 words/min`.

**The evidence is a real film, transcribed from its own audio track.** `test/story-engine-voice.mjs`
starts from a blank workspace, brings in two pictures with + File, types a four-line two-act story,
narrates it at 150 words a minute (asked 150, **reads 149.7**), drags both pictures and the voice onto
a film card, and presses Make. The published MP4 is decoded and its AAC track transcribed: **27 of 30
words recovered, WER 0.100, verdict `understood`** (the first measurement of this walk read 26 of 30,
0.133 - one of those errors turned out to be this repository's own rounding; see the section at the
top of this changelog). The same walk with the built-in voice is 1.0. The
film also measures as a film: h264/AAC, plays in the canvas, its track correlates 1.000 with the take
it names, each act's frame scores 0.909 and 0.972 against its own picture (the other picture 0.507
and 0.547), and the worst caption reads at 13.3 characters a second where 20 is comfortable.

**No stored take changed, and that was the constraint.** `engine` is a recorded field like the reading
table, and **absent means the built-in voice, always** - so every take made before the field existed
reproduces byte for byte on a machine that has an engine installed, which is checked by running the
the voice tests with one present (34 tests across `narration`, `voice`, `voice-takes-still-verify`
and `engine`, including the fixture take that must reproduce to 1.000 and the old-rules take; 25 pass
and 9 skip without an engine, and none skip with one). A take that names an engine is **refused by
name** when that engine, its
version, or its voice inside it is missing, never silently re-rendered by another.

Three details were decided by measurement rather than preference:

* **The engine's American voice.** On the 69-word corpus at 150 wpm: `en` 0.116, `en-gb` 0.116,
  `en-us` **0.043** - which reproduces the recorded eSpeak reference exactly. Three times fewer
  misheard words on the same audio. The voice name is recorded in every take for the same reason the
  engine is: swapping it later must not silently change the sound of a take that named the old one.
* **The pace.** eSpeak's `-s` is not this project's words per minute - it pads every phrase with
  about a third of a second of silence, which is real audio this take's pace is measured over - so
  `--wpm` is met by measuring and correcting, up to six passes at 3%. Measured: 120 -> 117.1,
  150 -> 148.5, 200 -> 202.1. The first version corrected in the wrong direction and diverged to the
  engine's ceiling, reporting a reachable 150 as unreachable; that is why the sign is commented.
* **What the residual three words are.** NOT the pace: an earlier version of this entry said "four
  paces, same errors" and that was false - re-measured on this story at 100, 132, 175 and 200 wpm
  the WER is 0.067, 0.100, 0.200 and 0.167 with **different words failing each time**, so what survives is
  only that these substitutions are not caused *at 150 wpm*. Also not the AAC encoder (the raw WAV
  transcribes identically). **The phrase silence is not settled, and an earlier version of this file
  was wrong about it.** At engine speed 116 the product's own inter-phrase tail costs the word "By"
  (eSpeak's single call 0.067, the product's per-phrase join 0.100, the tails trimmed 0.067); at the
  132 this build actually speaks, none of the tested tail caps reduces WER and
  eSpeak's own single call also says "A evening", while "By evening the last boat turns for home."
  alone is heard as "My evening". So it is not a defect this build can remove at its own pace. `gull` is heard
  as "girl" and `drops` as "raps" in every position, including alone - that is the engine's front end
  and a small recognizer. And **one of the four was ours**: see the rounding fix at the top of this
  changelog, which recovered "harbour" and took the walk from 0.133 to 0.100. A larger recognizer
  would measure what is left better; there is none offline here.

**Not done, and not claimed.** Whether a *person* follows it - a recognizer is strong evidence and not
a listener, and `voice/listening-test.mjs` still has no answer on it. A machine with no engine still
makes a film nobody can follow, and its card says `the built-in voice` so that is visible rather than
mysterious. The built-in voice itself is untouched.

`docs/evidence/voice-not-intelligible.md` is now `voice-not-understood.md`: the old numbers are kept
in it unchanged, because they are what a future change is judged against, and the new ones sit beside
them.

## Unreleased — a film can have more than one picture, and a picture that has gone is refused instead of quietly dropped, 2026-11-28

**The next step the project index named was continuing with independently editable scenes, and the
release build could not reach one.** A film was one still with a title over it. A video card did lay
its linked pictures one after another, but an image card's only methods handed the work to an
agent, and the model route on this machine does not answer - so a second picture cost a model, and
there was no way to pay it. The pictures a film could show were the ones a person happened to have
on disk.

Two changes close that. `titlecard` is a picture method the server runs: one 1280x720 frame drawn
from the card's words, with colours derived from the words, rendered through the project's own
Remotion install and byte-identical when rendered again (measured 1.4 s). A blank canvas now goes
sentence → spoken take → two pictures → film of two scenes with no account and no network.

Linked pictures are scenes. They appear in link order, each is shown for the speech that belongs to
it, and every cut sits on a phrase boundary the voice actually made - `planScenes` apportions the
narration by *spoken duration* and picks existing phrase starts as boundaries, so a change of
picture never splits a sentence. Each scene is captioned with its own words rather than the take's
first line. More pictures than phrase times is refused rather than cut at an even split, because an
even split looks deliberate and is not.

The film check now measures the pictures too. Each scene's frame is decoded from the published file
(through the bundled ffmpeg's `image2` muxer - it has no `rawvideo` muxer, which is why this is
written the way it is) and correlated against the bytes of the picture that scene names, with the
caption band cropped off. A film showing the first picture for its whole length is a real h264 file
of the right duration carrying the whole narration, so every earlier check passes it; this one
refuses it and names the scene.

The first version of that check used a fixed 0.8 agreement and was too weak - found by walking a
real re-cut rather than by reading it. Replacing one picture of a two-scene film and re-cutting it
measured the replacement at 0.950 against its own scene and 0.865 against the other picture, so the
two pictures of one film sat 0.065 apart and a swapped scene would have passed. Two pictures made by
one method share a layout and differ only in words and hue; no absolute number separates them. Each
scene's frame is now compared with every picture the film uses and must rank as its own by a margin,
with the absolute number kept as a floor and still reported. The control is that mix-up: with the
ranking removed the test accepts the film (`a film playing the first picture in its second scene was
accepted`), and with it the film is refused and both cards are named. A take made before scenes existed carries no scene record and the
card promises nothing about its pictures.

**A supervisor found the defect worth more than the feature.** They copied a real two-scene
workspace, removed one picture's published file, left the link in place, and pressed Make. The run
went ahead, the frozen material silently lacked that picture, and a one-scene film was published
over the two-scene take. Nothing failed, so nothing said anything. The press now refuses before
anything is created and names the card and the file (`#4 (image, v1-card.png) is linked to this
card but its file is no longer in the workspace`), states that the take on the card is unchanged,
and gives the two ways forward. A second guard sits in the cut itself, so an unreadable picture it
was handed is an error rather than a smaller film - with the press-level refusal removed, the test
still fails on that guard.

The same supervisor then could not remove one of the film's links without moving a card first, and that took three rounds to get right.

Four links leaving one card towards four cards at the same height were drawn from the same point on the card's edge, so they were one line - right-clicking it removed whichever link happened to be on top, which the person had no way of knowing. Links now leave their source at points fanned around the header line, in world units so zoom does not change the fan.

That was not enough, and the supervisor said so with the coordinates: right-clicking nearer picture #4's line at (1327,164) still unlinked text card #1. The pick was paint order - `elementsFromPoint()[0]`, whichever 20 px hit stroke was painted last - and every hit path also carried its own `oncontextmenu`, so the path under the pointer answered before any smarter rule could run. The pick is now the curve nearest the pointer by sampled distance, the per-path handler is gone, and the canvas says which link went.

A fifth report was about the sentence rather than the drawing: removing each of those two links produced `Removed the link from card #1.` both times, so the receipt could not tell the narration's link from the film's. It now names both ends, by card and by the artifact each holds.

A fourth report found the other end of the same mistake. Fanning a card's *incoming* links fixed four sources into one film and left the commonest canvas there is untouched: one text card feeding both a narration and a film, three cards at one height. Those two links share a source, so they left the same point and ran on top of each other for their first stretch, and a right-click at (325,160) removed the narration without saying which link it meant. A link's offset is now decided against both ends - its source's other outgoing links and its target's other incoming ones - so no two links share an anchor either way.

Most of the work was the test, and two earlier versions of it were wrong in ways worth writing down. Clicking exactly on a line proves nothing: measured at each curve's midpoint, the topmost stroke is the right one, so a paint-order build passes. Scanning along a line can never disagree either, since a line is zero px from itself - the second version failed on its own precondition. The shipped test finds a point where one stroke is under the pointer while a different curve is nearer (which needs a card-free band, hence sources in a column), asserts that disagreement, clicks it for real and requires the nearest link to go. It fails on the paint-order build at `at (804,454) the nearest link is #2 (9.00px) and the strokes under the pointer start with #3 ... Inputs were [1,2,3], are [1,2]`, and passes on the shipped one.

That supervisor also caught the test's description being wrong: `test/scenes-canvas.test.mjs`
claimed it used no HTTP shortcuts while every link was a `fetch('/api/link')`. A test that wired the
graph over HTTP would pass with the drag gesture broken, and would be evidence for a path nobody
walks. It now creates each card by double-clicking where it should stay, links by dragging title
bars, and asserts the dragged card returns to its place - all with the mouse.

`test/scenes.test.mjs` and `test/scenes-canvas.test.mjs`; `npm test` was **192/192** with a browser at that commit. The same day added bringing your own file in from the canvas, per-phrase caption cues and picture framing, and the suite is **213/213**.

## Unreleased — the film check hears the whole narration, and an old take keeps its old measurement, 2026-11-28

**A correct film was refused at the entry, and then a wrong one was accepted. Both were in the same
check, and both were found by walking the product rather than by reading it.**

`verifyFilm` decided whether a film carried its narration by correlating one 0.25 s window taken
from the *middle* of the take at every candidate delay. The first film made from a blank canvas (two
lines, spoken at 135 wpm) was refused with `the film's soundtrack is not the narration it was given
(best agreement 0.44), so it is playing something else` - and nothing was wrong with it. The
script's first sentence ends near the halfway mark, so the window held a pause, where both signals
are almost zero and every lag scores noise. Where a pause falls is a property of the script, not of
the audio being wrong; every test before this used one short sentence, whose middle is speech.

The first fix picked the *loudest* windows instead, which repaired that case and opened a worse
hole, which a supervisor measured on an accepted 5.57 s film: keep the first 3.23 s of the narration,
replace the rest with silence, and the film still passed at 0.999 - because every window the check
sampled happened to be one of the kept ones. A check that samples the parts most likely to be right
cannot fail.

**The check now measures every part of the narration.** The encoder's delay is found from the loud
windows (silence cannot align anything), then each tenth of a second the narration speaks is
compared at that alignment, with the delay refined slightly per window. A window where the narration
itself is quiet is a written pause and is not required to match; a window where it speaks must agree.
The card reports the *worst* window and how much of the take it covers (`worst window 0.993 of 58 of
60 windows`), so a good middle can no longer speak for a bad end. Refusals name the time: `from
3.20s the film plays nothing where its narration is speaking`. A wrong recording is reported as a
different recording rather than as this take with a piece missing, so a person does not go looking
for a cut that was never made. Measured on one real 12 s render, in both directions: a complete narration with pauses between its
lines passes and reports its worst window, and five changes to that film are each refused and
located - a silence tail from 3.23 s, a 0.6 s hole mid-take, another take's voice, a truncated
picture, an all-zero track (`test/film-alignment.test.mjs`). The whole-narration check
costs about 0.35 s, so a creator never waits on it.

**An older take keeps its older measurement.** Strengthening the check also relabelled films made
before it: their record holds a correlation and no window count, and the card started presenting
that number as a `worst window` beside a promise that every tenth of a second had been checked - a
claim nobody made when the film was accepted. A supervisor opened an accepted 5.65 s film and caught
it. Now the label comes from the record: an old take reads `matched 0.999 (one sampled window; a new
cut is checked over every tenth of a second)`, a new one reads the worst window and its coverage,
and opening a workspace stays a read - the published film is byte-identical afterwards
(`test/film-record-age.test.mjs`).

## Unreleased — a blank canvas makes a playable film with no model and no account, 2026-11-28

Every method in the registry handed its work to Codex, so the first step of every chain - a text
card holding a sentence - needed a working model route. On this machine that route does not answer
(`workspace routing discovery timed out`, `docs/evidence/`), and the measurement was blunt: a blank
canvas, one card, one sentence, Generate, `Cannot run the Codex CLI ... not installed or on PATH`.
There was no way to the film after that. A supervisor reproduced the same wall from the release
build: choosing narration without Codex reported clearly, kept the text, allowed a retry - and
produced no sound.

**Three methods now run in the server, and a new card of each type starts on one.** `plain` writes
the sentence you typed, `readaloud` speaks it with the voice in `voice/` at the pace set on the
card, and `firstcut` cuts it into an h264 film over the linked poster with the text's first line as
the title. No Codex, no model, no network. Measured on a real browser walk from a blank canvas: a
120 wpm first take read at 120.7, a 1280x720 h264/AAC film 3.56 s long, its embedded track
correlated 1.000 with the narration it was given, played in the canvas with `duration 3.56` - and
the probe agent was never called. A supervisor's independent run: 720p, 5.65 s, correlation 0.999.

The methods that need a model are still there and are no longer easy to mistake for the others:
every card prints whether its method `runs here, no model` or `sends this card to a model`, the
toolbar's model settings say *for agent cards*, and the press reads **Make** on a built-in card and
**Generate** on an agent one. A supervisor walking the new defaults could not tell which step wrote
his words down and which would spend a model; that is the defect this line fixes.

**The first take has its pace box, and it is the pace that is used.** The box used to appear only
after a take existed, so a first read's speed came from an instruction in the prompt - a request an
agent had to interpret. It now sits on a `readaloud` card from the start at 150 wpm, the number
typed goes with the press, and the card records the words' source with the pace: `the words from #2
- read at 110 words a minute`. After the take the box describes the bytes and Read again re-reads
them, so one control means an intention before the first press and a measurement after it.

**A film still has to prove it is the film it claims.** The built-in path is not a shortcut past the
checks: `verifyFilm` requires a real video stream, a duration at least as long as the narration, an
embedded track that is not silence, and an embedded track that *is this narration* - extracted and
correlated after the encoder's delay. Negative controls built from a real render, each changing one
thing: a silent track, a film truncated to one second, a film carrying a different take's voice, and
a film with no audio stream. Each is refused with its own sentence.

**A film publishes the composition that made it.** The first version published a file of comments
naming the soundtrack and the length, and a supervisor opened it expecting the render's source. The
thing that decided how the film looks was in the run directory and was deleted with it - the same
hole the narration timeline exists to prevent, in a place nobody had looked. The published
`first-cut-source.jsx` now carries the header *and* the JSX; a supervisor re-rendered from it and
the frozen WAV in a clean directory and got a byte-identical MP4.

**Found while walking the real entry, not by reading the code:** `makeCancelSignal()` in Remotion
4.0.513 returns `{cancelSignal, cancel}`, not the `[signal, cancel]` tuple the first version
destructured - the narration had already published and the film died one frame in with a TypeError.
A supervisor hit it first on an isolated copy of the same code. Stop now also reaches the Remotion
renderer, not only the next check after it.

Tests: `test/first-cut.test.mjs` (seven: the whole chain from an empty workspace with a probe
agent that must never be called, the record being the source that rendered the film, three refusals
that publish nothing, the four film-check negative controls, the canvas pace box before the first
take, a server-read take re-read at another pace without re-cutting the film already made from it,
and Stop during a render keeping the approved film, its sources and its measurements). Suite:
185/185 with a real Chromium.

Two paths were walked by a supervisor before they were tests, and both were checked by hand first:
changing the box from 140 to 115 and pressing Read again measured 115.2 while the existing film kept
playing the original narration and the next Generate said it would use the new one; and Stop during
a re-cut settled as `cancelled` with the original MP4, the frozen sources and the measured record
all intact and the card ready to try again. The Stop test was tightened after a probe showed the
first version could pass by stopping *before* the renderer had started - it now presses Stop only
once the run's own bundle exists, and asserts that it got that far.

## Unreleased — the same narration can be read again at another pace from the card, without a model, 2026-11-28

The pace was a number you could set with `--wpm`, but only an agent could set it: a person who
had approved a take and wanted it slower had exactly one control, Generate, which starts a model,
re-chooses the script, and - on this machine - cannot run at all. So "trying another pace" meant
"redoing the take and hoping", which is not the thing anybody asked for.

**A narration card now has a pace box and Read again.** The server re-reads the words out of the
take's OWN published `timeline.json` with `voice/render.mjs`, at the requested pace, keeping the
reading table and pitch the take recorded, and publishes through the same `verifyNarration` gate an
agent take faces. There is no agent in the path. Beyond the acoustic checks, the earlier take is
re-rendered at the settings its own record names and the bytes compared: when they are identical,
`same voice, only the pace changed` is a fact about the files, and when an older build's take cannot
be reproduced the card says `same words, a new recording` with the reason instead of assuming. The
take it came from stays as `kept v1`, and the compare panel plays both.

Walking this found three defects, all in the code written this round, and all found by an operator
rather than by me:

- **A Stop published anyway.** The comparison re-render takes about a second, and Stop is pressed
exactly in that window. `reproducesPrevious` caught every rejection from that probe - including the
one raised by the kill - and answered `same: false`, so the re-read went on to publish a new take
while the receipt said the user had stopped it. The stop is now a typed error that is rethrown, the
check is repeated immediately before `publish`, and `test/repace.test.mjs` holds it with a
`HYPERMAKER_REPACE_HOLD_BEFORE_PUBLISH_MS` seam, the same pattern the guard already uses.
- **A successful re-read never settled.** The success path wrote the new take without
`status: "idle"`, so the card sat on *Generating…* forever and every later press was answered
"already generating". My own first probe hung on this before the operator reported it.
- **A no-op press spent a version.** Pressing Read again without editing the box (which showed 147)
produced a second take at 147.0 and selected it - no new intent, one more version, two takes nobody
can tell apart in the comparison panel. A request for the integer the box displays is now answered
with a notice and no new take, and a byte-identical render is refused the same way.

**What is still not there.** A pace control before the first read: the box appears once a take
exists, so the first take's pace still comes from the instruction in the card's prompt. And the
listening question is untouched - these takes measure as speech and are bound to their scripts, and
nobody has said whether a person understands them.

Tests: `test/repace.test.mjs` (four: a re-read at another pace keeps the earlier take and measures
at the pace asked for; the same words at the same pace makes no take; a tone card, an empty card and
an impossible pace each say why; Stop during the comparison keeps the approved bytes) and
`test/repace-ui.test.mjs` (three: the canvas walk - find the control, type through a card refresh,
ask, see the re-read note, find the earlier take, play both panes - a linked film that is not re-cut
by re-reading its narration and says which take it was made from, and no control on a card that
cannot use it).

Running the suite from this checkout also showed an environment limit worth naming rather than
leaving as a mystery: with `TMPDIR` inside `/mnt/d` (WSL's DrvFs) Chromium cannot create its
profile, so 39 browser cases failed to launch while the same commit passed 177/177 with the scratch
directory on a Linux filesystem. DrvFs also ignores `chmod`, which made one case fail as though the
server had stopped refusing a read-only folder; `test/server.mjs` now probes the fixture directory,
so that case skips with the reason. Both are documented in the README and `docs/impl.md`.

## Unreleased — a narration's pace is a number you can set, and the card says what you got, 2026-11-28

A person asked whether they could control the pace of a film's voice. The only setting was
`--rate`, and it meant the opposite of what it said.

**The pace knob was documented backwards.** `rate` multiplies every duration, so 0.8 makes a
take 20% shorter and 1.3 makes it 30% longer - and the code comment, the CLI's usage text, and
every sentence a writer would have read called 1.3 the *brisk* one. Measured on a 9-word line:
2.9 s at 0.8, 3.6 s at 1.0, 4.7 s at 1.3. Nothing caught it, because every pace the multiplier
allows measures as speech (0.5 is 3.85 words/second, 2.5 is 0.78), so the judge has no opinion
about pace at all. A writer following the documentation produced the wrong take and no check
disagreed.

The arithmetic was **not** flipped. Every published take records the multiplier that made its
bytes and has to keep reproducing from it; changing what the number means would make every one
of them re-render to different audio and fail its own verification. What changed is the setting
a person is given and the words around the old one:

- `--wpm N` speaks at N words per minute - 110 deliberate, 150 ordinary, 200 brisk. It is met by
  measurement, not by a constant: the take is rendered at 1.0, its words per minute counted from
  its own segment records, the multiplier corrected by the ratio, and the take re-rendered once.
  Across 110-260 wpm on a three-sentence script it lands within about 1%.
- The timeline records `pace.wpm` and, only when one was asked for, `pace.askedWpm`. The server
  recomputes the pace from the take's phrase records rather than trusting the tool's own number,
  and the card prints `asked 200 words/min, reads at 198.9`. Older takes state their pace and
  name no request, instead of having one invented for them.
- The documents state the multiplier in duration only, and the percentages are pinned by test:
  a reviewer caught `0.8 is 20% faster` in a draft, which is 25% more words per minute, not 20%
  - the reciprocal quoted as the same quantity, which is how the original got backwards.
- The method guide tells an agent which setting to pass, which not to, and that a line of the
  script is a sentence with a short gap after it while a blank line adds nothing.

**What is not established.** Whether a *model* reads "brisk" and passes 200. A real run was
attempted and stopped at workspace discovery: `codex-cli 0.172.0` is installed locally with
credentials present, every turn failed with `workspace routing discovery timed out` against
`chatgpt.com/backend-api/ps/mcp`, and the model turn never began. Measured per route rather
than in one lumpy sentence - the site is reachable from the host, discovery answers 451, the
model entry answers 405 to an unauthenticated GET, and the agent's own sandbox gets nothing
from those names while `example.com` returns 200. So this is not "the model backend is down";
it is a specific link that needs a real, authorized entry point completing discovery, and the
next attempt must say which route it used. `docs/evidence/` holds the transcript and the
table. The model half is still owed, and `test/guide-pace.test.mjs` pins only the checkable
half: the instruction is in the assembled prompt, with the right numbers and the right
warning, and the guide's own "within about 1%" claim is true of the tool. At the time of that
change there was also no pace control on the canvas: an agent could pass `--wpm` and the card showed
the result, but a person could not set it by hand. That was fixed in the entry above - a take can
now be read again at another pace from the card - and the remaining gap is the first read, whose
pace still comes from the instruction in the card's prompt.

Tests: `test/pace.test.mjs` (three: a requested pace is the pace the bytes have, the multiplier
still means what it meant and the recorded multiplier reproduces the take, and a pace out of
range is refused with the limit and the pace actually reached) and `test/guide-pace.test.mjs`
(two: the instruction reaches the prompt an agent is given, and the guide's promise is measured).
Negative control for the guide test: with the two pacing lines removed from the method source it
fails at `the guide names the setting a writer should pass`. The story now asks for a pace in the
voice card's own instruction and asserts the card reports both numbers.

## Unreleased — a short film can be made, compared, and continued, and only one take sounds at a time, 2026-11-28

The slice this round was given: walk a real short-film creation flow - see what material
changed, compare against an older cut, continue from that older cut on purpose, and end up
with two cuts that genuinely play. That flow is now one rerunnable command,
`test/film-story.mjs`, and walking it found a defect the existing tests could not.

**Comparing two narrated cuts played both of them at once.** The panel draws two players
side by side, and until now nothing stopped them both sounding: pressing play on the older
take while the newer one was running left two voices over each other. The panel could
compare pictures and not sound, on a product whose films carry narration - which is the
one comparison a person opens it to make. The canvas now stops any other `audio`/`video`
when one starts, as a document-level capture listener, so it also covers a card preview
left playing behind the overlay. Pausing the other element fires its own `pause`, and that
is what clears a narration's phrase chip, so the card and the player stay in agreement.
`test/compare-playback.test.mjs` is the gate; on the code before the listener it fails with
`both takes played at once (right at 0.74s)`.

**The flow itself, and what it checks.** One stand-in agent (`test/film-story-agent.mjs`)
dispatches on the card's type and renders for real: Remotion stills and h264 film, and the
repository's own voice via `voice/render.mjs` with the guide's `--check` step. The story
walks the browser entry: words, then a narration linked from them, then a poster, then a
film linked from both; the words and the poster are rewritten and a second cut is made; the
compare panel shows the two with each take's own material version; the first cut is
restored, its narration and poster are restored upstream, and a third cut is made from that
same take with a different instruction. Three checks make "playable" mean something:
ffprobe for the container and duration, non-silent samples from the extracted track, and
the extracted track correlated against the take's **own frozen narration copy** - so a film
playing the previous take's voice is caught. On the three cuts here: 0.999 aligned, 0.017
against a different take.

**The audio check had to survive an encoder, and say so.** The first version compared at
zero lag and measured **-0.05** on an honest film: every AAC stream starts a few hundred
samples after its source, so two identical signals read as unrelated. It now searches a
bounded offset (±150 ms, far wider than an encoder delay and far narrower than a different
take), reports the lag in milliseconds beside the aligned score, and keeps the unaligned
number so nobody has to trust a bar that silently moves. Measured lag here is -941 samples,
-4.3 ms. Both cuts were also played in the browser, in both panes at once, and each clock
was asserted to advance; the card's own preview was played after a reload and asserted to
show the take the card names.

- **Three cuts of one film downloaded as three `film.mp4`.** Reported by an operator who
exported each kept take after the first cut of this slice: the bytes were each right, and
the suggested filenames were identical, so outside the canvas the takes were told apart
only by the order they were saved in. The card's title is deliberately the same across
takes - the version is shown beside it on screen - and the download name was built from
that title alone. A download now carries the take's own version before the extension
(`film-v2.mp4`); an imported constant, which has no version, keeps the name it already
had. The story exports all three takes and asserts the three names differ and each names
its own version.

Tests: `test/compare-playback.test.mjs` (one player sounds at a time, and closing the panel
leaves nothing playing) and `test/download-name.test.mjs` (two takes download under two
names that say which take they are, an imported file keeps its own, and a name with no
extension is not mangled) join the suite. Negative controls, run in an isolated export of
`f4b59a2`: `compare-playback` fails with `both takes played at once (right at 0.74s)`, and
both download cases fail, the first at `the card's take downloads as result.txt`. The story
is deliberately not part of `npm test`: it renders three films and takes a couple of
minutes. Suite: **158/158** with a usable Chromium.

## Unreleased — a revision can be read back, and one canvas cannot fall into another, 2026-11-28

The story this slice was given: make something from a line of text and a picture, change
one of those materials, make a second take, then look at both and be able to say which
material and which instruction actually went into which take - and go back to the first
take's meaning and keep editing it. Walked through the real browser entry, the story did
work; what it could not do was answer the reading-back part.

**A take said what it was asked for, never what it was made of.** The record already held
it - each version keeps a frozen copy of each source, and each source names the artifact it
came from, publish prefix included (`versions/v2-poster.png`). The card printed `poster.png`
for every take, because `shown()` strips that prefix, and the compare panes named no
material at all. Two films made from two different posters therefore read `made from #2
image poster.png`, identically. The card now prints the material's version as a qualifier
(`poster.png (v1)`), and each compare pane prints its own take's materials, so the two
panes disagree exactly when the material changed between them.

**The next press is now stated before it happens.** `made from` describes the artifact on
the card. Once the card upstream had been generated again, those were no longer the bytes
the next run would freeze - a supervisor went back to an older take, edited its prompt and
pressed Generate, and only found out afterwards which material the new take had eaten. When
the live links disagree with the take on the card, the card says `next Generate uses …`
and names the material that would be frozen; unlinking the last input says it would use no
material, rather than falling silent. Silence when they agree, because a line that repeats
the one above it teaches people to stop reading both.

**A run belongs to the workspace it was started in.** Three failures, one cause: a live run
was treated as a property of the server process and of a bare node id, while ids are per
workspace. Opening B while A was generating made B's card 1 look busy and refused its
Generate; the run that finished while B was open wrote its artifact, prompt and sources
into B's card 1; and coming back to A mid-run rewrote A's own live card as interrupted.
`running`, its attempt directories, and every line of a run now carry the workspace, and a
finished run's outcome is written into the run's own `workspace.yml` (queued per
workspace) instead of whichever canvas is on screen. Coming back to a workspace whose run
is still going keeps Stop working.

**Opening a workspace is one switch.** It used to set the path and then await recovery,
which puts back the files of a card whose run died - seconds of copying for a large card.
For that window the server answered with the new workspace's path and the old workspace's
cards. Now the new workspace's file is written first and the path and cards change
together; a failed open (a file where a folder was meant, a read-only directory) leaves the
canvas that was open exactly as it was, and the next open still works - a rejected promise
was once stored as "the open queue" and made every later open fail until a restart. An open
also waits for outcomes already queued for its workspace, so a run that finishes during an
open appears in the open's own reply.

**A key declared after its first use crashed the ordinary start.** The live-run tables are
keyed by workspace and card; that key was declared below the module-load `adopt()` that uses
it, so starting the server against a workspace that already had cards threw
`Cannot access 'slot' before initialization` and exited, while an empty workspace never
entered the loop and started fine. Every test that opened a workspace from scratch was
exactly the case that could not catch it.

Tests: `test/revision.test.mjs` (a take's material version on the card and per compare pane,
restoring the older meaning, surviving a reload, and the `next Generate` line) and
`test/workspace-switch.test.mjs` (eight cases: starting against existing cards, a failed
open leaving the canvas intact and the next open working, a read-only directory refused
without disturbing the canvas, a run finishing during an open, the two workspaces' cards
not borrowing each other's runs in either direction, a half-open workspace never being
visible, and Stop still reaching the run after switching away and back). Negative controls,
run in an isolated export of `f9b79de`: seven of the eight fail there, each at the
assertion that names its own failure; `test/revision.test.mjs` fails at its first assertion
(`got "made from #1 text result.txt"`). One of them was written badly first and passed
against the old server - a single shared release gate let the second test's run stop
blocking, so the two runs never overlapped - which is why each gate is now keyed by the
instruction it releases.
Suite: **155/155** with a usable Chromium.

## Unreleased — one press is one run, from the press itself, 2026-11-28

A supervisor found that two open canvases pressing Generate on the same card at the same
moment each got `202` and the card ended on `v3`: two agents, two guards, two publishes
for one press each. It reproduced with an 8 MiB picture next to the card - and that is the
shape of the bug. A card was marked `running` only when the agent was spawned, while the
seconds before that (adopting the old take into `versions/`, copying the frozen sources,
and above all copying every file the card holds into the run's guard) ran unmarked. The
ordinary "second Generate while running" test passed because it waited for the agent's own
`argv.json` first - it never stood in the gap.

The same gap had a second face, which the supervisor also measured: pressing Stop during
that copy was answered `not generating`, and the run went ahead and billed.

**The claim is taken synchronously in the request handler**, before the first await past
reading the body, and the object it puts in the run slot is `{agent, stopping, cancel()}`.
So the second press sees the first and is refused with `already generating`; the card is
`running` (and offers Stop) from the press; Stop before a process exists records the press
and the run is stopped the instant it starts, or is never started at all when it happens
while the snapshot is still being taken. Every reply that starts nothing - a refusal, a
thrown preparation - gives the slot back, and a release only clears the slot when it still
owns it (`releaseClaim`), so a settled run cannot free a card that has already started
again.

Tests: three in `test/prepare-window.test.mjs`, through the HTTP entry point, with the
snapshot step held open by `HYPERMAKER_HOLD_BEFORE_GUARD_MS` (tests only) so the window is
entered rather than raced. Two presses over two separate connections (a shared `fetch`
agent queues them, which is not the situation) must answer `202`/`409` and publish one
take; Stop during the preparation leaves the approved take, publishes nothing, spawns no
process, and the card can be used again afterwards; and a settled run does not release the
claim of the run that follows it. With the claim deferred back to the spawn, the first of
these fails with two `202`s - the negative control - and the other two stay green, which is
what they are for. Suite: **155/155** with a usable Chromium, 24 skipped here.

## Unreleased — a card can be redone without losing what you put beside it, 2026-11-28

The open gap was stated plainly in the README and in the status doc: the harness
kept a run out of the card's directory, but the agent was launched with
`HYPERMAKER_CARD_DIR` and `--sandbox danger-full-access`, so an agent that decided
to tidy could delete a file its owner put there and the run still reported `idle`.
A probe had measured exactly that (200 before the run, 404 after). This closes it in
layers, because no single one of them is a boundary against a process with an open
sandbox.

**The run no longer works inside the card.** A run's directory is
`<workdir>/.runs/<card>/<start>` instead of `<card>/attempts/<start>`, and
`HYPERMAKER_CARD_DIR` is no longer passed. The card's path stays in the prompt as
text, because a real agent has to read the linked material by path - and that is the
point: text is a request, a variable naming the directory is an invitation.

**The card is copied before the agent starts, and put back afterwards.** Every file
the card holds is copied into `<run>/.guard` with a sha256 in a manifest. After the
run - success, Stop, failure, or the next startup when the server died - each file is
hashed again and restored if it is gone or different, and the card says which one.
A successful run that had to repair the card is reported as an error rather than as a
clean result, because it made its output from material it modified; a stopped run
stays `cancelled` with the repair noted in the same sentence. A crash writes
`KEPT-AFTER-CRASH.txt` beside the card, since nobody was watching when it happened.

**The copies are copies, and that is the crux.** The first version hardlinked and was
wrong: the commonest way a tool saves is to reopen the existing file and write into
it, and a hardlink shares the content, so such a save changes the "saved" copy too
and an inode comparison reports the file untouched. A supervisor named this before it
shipped. The guard now holds independent bytes and compares content, and
`test/keep-card.test.mjs` writes a same-length overwrite through `openSync("r+")` to
prove it.

**A supervisor then found the boundary was invisible.** A 65 MiB clip next to a card - an
ordinary piece of video material - went through a normal run, and neither the press nor
the card said it was outside the copy tier; the old code only mentioned such files after
something had already gone wrong. The guard now has two tiers: a file up to 64 MiB is
copied (so a deletion *and* an in-place rewrite are repaired), a larger one is hardlinked
(so a deletion is still repaired, and an in-place rewrite of it is the one thing not
covered). `guardNotice` returns that sentence before the agent starts, the press that
starts the run carries it, and it is stored as `notice` on the card so closing the page
does not lose it. The first wiring of that had the notice dropped when the running record
was built from a copy taken before it - the same silence one layer down - found by the
test that reads the card mid-run.

Tests: eight in `test/keep-card.test.mjs`, all through the HTTP entry point with a
stand-in agent that deletes a file, deletes one three levels down, overwrites in
place, hangs so the run can be stopped, or hangs so the server can be killed; two more
cover the size boundary (a 65 MiB clip is announced at the press and put back when
deleted, an ordinary card gets no notice). With the guard disabled, exactly the five
damage cases fail and the clean run stays green. The supervisor then reloaded the page
mid-run, which is what a person does during a long render, and the notice was gone from
the canvas while the server still had it: the card was built without it and `sync()`
only ever cleared notices. `shell()` and `sync()` now render the stored notice, a second
supervisor-visible detail is pinned too (Stop is still offered after the reload), and
`test/canvas-protection.test.mjs` drives that in a real browser - skipped here, where no
Chromium is installed, and reported as skipped rather than passed. Suite: **143/143**
with a usable Chromium, 24 skipped here for the missing browser. What this still does not promise: a rewrite in place of a file over 64 MiB,
which the person is told about before the run, and the take on the card, which is
protected by publishing rather than by the guard.

## Unreleased — a listening sheet keeps what the listener wrote, and the score says what it is a score of, 2026-11-28

Everything here came from a supervisor filling the sheet in, not from reading the code. The tool had
already been made repeatable; what repeated use exposed is that it did not yet agree with its own
input.

**A note is a result.** The supervisor listened, could make out no words at all, left every line
blank and wrote the finding under `## Notes`. The guard added in the previous slice read only the
line bodies, so that sheet looked untouched: the re-run reported success and replaced the file.
The sheet is now read in two sections, `## Transcript` and `## Notes`, and *either* half is enough
to refuse a run (exit 3, naming `--fresh`), because "I could hear a machine and not one word of it"
is exactly what this tool exists to find out.

**Only the transcript is scored.** Next the supervisor quoted line 2 under Notes in the sheet's own
`**Line 2.** ...` shape, to say what they had heard of it. That comment was read as an answer to
line 2, and a sheet that had been 50% scored 100%. Comments are commentary: `readSheet` parses the
transcript section only, and the note is kept verbatim in `score.json` and printed with the report,
never counted.

**The receipt now agrees with the denominator.** Two sentences were false. "Unfilled lines: … - a
blank line scores as every word missed, so 50.0% covers only the lines you wrote down" - it does
not: the blank line's words stay in the denominator and count as missed, which is why a half-heard
sheet scores 50% of the whole script and not 100% of the attempt. And a blank template with no note
at all was told "every line was left blank, so the note is the whole result". Three states are now
stated differently and correctly - untouched template, half-filled, half-filled with a note - each
with its numerator and denominator (`word accuracy: 50.0% (7 of 14 words heard; words on a blank
line count as missed)`), and the report carries `hits` and `total` alongside `accuracy`.

- **`test/voice.test.mjs`** gains two tests (131 total). One pins a note-only sheet: refused, kept
  byte for byte, scored with the note as the whole result, `--fresh` still able to clear it. The
  other pins the mixed sheet in **LF and CRLF** (the section split is a regex on a heading, and CRLF
  silently broke the first version of it): accuracy 0.5, `unfilled: [2]`, the note kept exactly,
  the receipt naming line 2 and the 14-word denominator, and a blank template never described as a
  note-only result. **Negative controls, each failing only its own assertion:** reading the whole
  file as the sheet; restoring "covers only the words you wrote down"; printing the note sentence
  whenever every line is blank; and the earlier two from the previous slice still hold.
- **The sheet's own instructions** now say that hearing nothing is a result - write it under Notes
  and leave the lines blank, and the sheet will be kept as left.

Tests: **131/131** with a usable Chromium, twice, 0 skipped. What this still does not settle is
unchanged and is the point of the tool: the listening result is **empty**. Sheet-handling defects
were found by someone reading the tool while filling a sheet in, and that is what these fixes
address; none of it is a reading of whether the voice can be understood. A paired-signal check
built with the same synthesizer would only show that two renders differ, so none is being offered
as a stand-in. The answer needs a person who did not write the script; a takeaway sample (real
WAV, real h264 film, blank sheet, `key.txt` kept apart) is what `node voice/listening-test.mjs
--out <dir>` produces for that, and no recogniser exists here (`whisper`, `vosk`, `ffmpeg` absent).

## Unreleased — the player takes over from a sentence button, and a listening run is repeatable, 2026-11-27

Two ordinary things a person does with the take they just made, both found by doing them rather
than by reading the code.

**Hear a sentence, then drag the player into the next one.** A supervisor pressed sentence 1,
then moved the player's own clock into sentence 2. The sound stopped 5 ms later, at 2.93 s -
exactly where the drag had landed. Sentence 1's end-watch was still armed, its measured end had
already gone by, and the first frame it looked at paused the player. A press is now a wish about
that press and not a mode: any pause drops the armed stop, and so does any move of the clock that
is bigger than the time that has actually elapsed (a sentence ending moves the clock ~16 ms, a
drag moves it seconds). What was asked for is then heard from where the clock is, to the end of
the file, and the lit sentence follows that clock. `paused`/`seeking` alone could not make this
distinction - the player fires `seeking` a task after the frame that noticed the jump.

- **`test/narration.test.mjs` asserts the join-up, in a real browser with the real WAV:** press
  sentence 1, drag into sentence 2, require a full second of sound from where the drag landed and
  the chip lit for sentence 2; pause and require it stays paused with nothing lit; then press
  sentence 1 again and require it still stops at its own measured end (so a takeover does not
  turn the stop off for good). **Negative control:** deleting the elapsed-time comparison fails
  the drag assertion at 2.93 s and nothing else.

**A listening run leaves evidence, not scratch.** `voice/listening-test.mjs` renders a real film,
and `bundle()` was writing its ~20 MB webpack output into the system temp directory and never
removing it: 19 stale bundles, 395 MB, were found from earlier runs, and a 7.7 GB tmpfs was down
to 20 MB. Repeated runs of the same check also overwrote `transcript.md` - the one artifact in
this project that only listening can make.

- **The build happens in a scratch directory of the run's own making, outside the output
  directory, and is deleted whole.** The first version of this fix built inside `--out` and then
  removed `build/` and `public/` there - and a supervisor had real files under both names, which
  a listening run deleted. A tool may clean up after itself; it may not clean up after its user.
  The finished `listen.mp4` and the measured `film-track.wav` are copied out before the scratch
  goes. What remains in the output directory is `listen.wav`, `listen.mp4`, `film-track.wav`
  (the bytes the peak was measured on), `transcript.md`, `key.txt` and the entry file. A run into a directory whose sheet already has answers is **refused** (exit 3, naming
  `--score` and `--fresh`), and `--fresh` is the explicit way to say the old sheet may go.
  `test/voice.test.mjs` pins both: an answered sheet surviving a refused run, `--fresh` replacing
  it, two repeat runs, and a `build/` and `public/` holding the listener's own files, unchanged.
  **Negative controls:** disabling the guard fails the refused-run assertion; putting back the
  deletion of the output `build/` fails the assertion that those files survive.
- **The film stand-ins do the same in their own node directories**, because they were the other
  three callers of `bundle()`:
  `test/fake-film-codex.mjs`, `test/fake-poster-codex.mjs`, `test/fake-remotion-codex.mjs` build
  under the node directory they own and remove the output. No rendering behaviour changed.

Tests: **129/129** with a usable Chromium (was 128); the new one is the listening-run check. What
this does not settle is unchanged: nobody has filled in a listening sheet, so nothing here says a
person understands the voice. Both slices make that question cheaper to ask - hearing one line
without regenerating, and a listening sheet a re-run can no longer destroy - and neither answers
it. `node voice/listening-test.mjs` is still the only entry that can.

## Unreleased — a number keeps its meaning, or it is refused, 2026-11-27

Four ordinary lines came back reading as a different sentence. **No listening session was
involved, here or in the round below**: each line was synthesized with the real reader, the
words it chose and the bytes it published were compared with what the line says, and a
reviewer reading the output reported the mismatch. A wrong amount needs no ear to notice -
it is a different list of words, and the same words render byte for byte to the same audio.
Measured on the build that shipped them, through the real reader:

| line | before | now |
| --- | --- | --- |
| `The ticket costs $1250.` | "twelve fifty dollars" — a price read as a year | one thousand two hundred fifty dollars |
| `It costs £0.50.` | "fifty cents" — the currency replaced | fifty pence |
| `1,000,000,000,000 dollars` | "one dollars" — the magnitude dropped | one trillion dollars |
| `It is -3.5 degrees.` | "three point five" — the sign dropped | minus three point five degrees |

A second round, on a script **pasted from a page** the reviewer copied, found three more,
all of them silent:

| line | before | now |
| --- | --- | --- |
| `−3.5` (U+2212) | "three point five" — read as positive | minus three point five |
| `¥500`, `₹500` | "five hundred" — the currency dropped | refused, naming the symbol |
| `½ cup` | nothing — the symbol vanished | refused, naming the symbol |
| `3.5°`, `1990–1995` | the degree or range mark dropped | refused, naming the symbol |

A number whose reading changes the meaning is worse than a refusal: the take plays, the voice
is clear, and the sentence is about a different amount. So a sign, a currency and a magnitude
are never dropped - and a symbol the voice cannot say is refused **by name, with the reason**,
because `¥ is a currency this voice does not name` is something a writer can act on.

- **`voice/numbers.mjs` takes the reading set**, because four of its readings had to change.
  Money is read as money and never as a year; each currency says its own subunit; magnitudes up
  to a trillion are named and **past that refused** (`cardinal` returns no reading instead of
  truncating); a leading `+`/`-` is said, and so is the pasted minus `−`.
- **`unsupportedSymbols()` names what it cannot say**: other currencies, fraction symbols,
  mathematical operators, the degree sign and the range dash. `tokenize` returns the reasons
  beside the tokens, and both `voice/render.mjs` and the server's narration check pass them on,
  so the message on the card says which character to replace.
- **A numeric shape the reader declines is refused, not read as its leftover letters.** `$5M`
  used to become "five M" and `$M` became "M" - a confident reading of a shape the reader had
  just said it did not know.
- **It is a new frozen reading set, `cmudict-4`** (now `CURRENT_READINGS`). `cmudict-3` keeps
  every reading it published, **the four wrong ones included**, because a take made with it
  sounds like them: compared against a checkout of the previous commit over 83 numeric tokens
  and 13 sentences, the two agree exactly, and a `cmudict-3` take of a line containing all four
  corrected shapes still verifies through `voice/verify-take.mjs` and is named `cmudict-3`.
  A sentence with no numeral in it still renders **byte-identically** under both tables.
- **Negative controls:** reverting the reader fails both new test files; reverting **only** the
  sign reading fails exactly the three sign-related tests and nothing else.
- **The card says which symbol, not that the run directory misbehaved.** Walking the real entry
  found this: a card holding `The price is ¥500.` published no take (right) and reported
  `the run's directory was modified during the run` (wrong and misleading). A narration agent
  that hits a refused script exits before writing its final JSON, and the server's "no final
  message" branch had only ever considered a tidied directory. The renderer's own sentence is on
  the agent's stderr, so it is carried through, preferring `¥ is a currency this voice does not
  name` over Node's stack noise. `test/refusal-message.test.mjs` fails on the old message.
- **The renderer's refusal no longer ends `¥500..`** or puts a `The symbols:` label in front of
  a sentence that already names the character.
- **Tests: 128/128** with a usable Chromium (was 114/114). Eight new in
  `test/numbers-fidelity.test.mjs`, four in `test/numbers-pasted.test.mjs`, one in
  `test/refusal-message.test.mjs`, and one in `test/docs.test.mjs` that pins how the wrong
  readings were *found*: the docs may not credit them to a listening session, because none
  took place and the project does not claim a person understood the voice.
- **The evidence attribution is corrected.** This entry previously credited the four wrong
  readings to a person hearing them, and the README called the two rounds listening sessions.
  Neither was true: both rounds were the real reader's output compared with the sentence by a
  person reading it, and no one has listened to a take, here or earlier. The wording is fixed in both READMEs, the
  status page and the code comments, and the honest version is now the one a test requires.

Still unproven, and unchanged: nobody has filled in a listening sheet, so nothing here says a
person can understand the voice. Both rounds above were a person *writing* the lines and
reading the reader's output, which is enough to catch a wrong amount - the sentence is wrong
before it is ever played. Whether the corrected sentence is *understandable by ear* is a
different question, and is why `node voice/listening-test.mjs` exists.

## Unreleased — a sentence can be heard on its own, and the card agrees with the player, 2026-11-27

A creator checking a take is almost never listening to it end to end: they changed one line,
and they want to know whether *that* line came out right. The narration card already carried
the phrases and their start times - the server measures them from the published bytes - but
they were only in a tooltip, so hearing sentence three meant scrubbing through the two before
it by ear.

- **Each measured phrase is a button, and it does not cost a generation.** It moves the card's
own player to that sentence's start and pauses at its measured end. Nothing is re-rendered (a
phrase's times are facts about the published file, so re-rendering would be a different take)
and no run is started (a listen must not cost a generation). The stop is watched frame by
frame rather than on `timeupdate`, which fires only a few times a second and let the player run
a quarter of a second into the next sentence before pausing.
- **Editing one line and keeping both takes still works, and the buttons follow.** The test
  changes a line upstream, generates a second take, keeps the replaced one, goes back to it,
  and checks the buttons describe *that* take's own words - because the timings travel with the
  version they were measured on - and that `voice/verify-take.mjs` still verifies the take the
  card is showing.
- **The lit sentence is read out of the player, not remembered from the press.** A supervisor
  found the difference: play sentence 2, pause with the player's own control, and the earlier
  build left the chip lit with the clock frozen - the card claiming a sentence was playing when
  nothing was. The mark is now derived from `currentTime` and `paused` every frame and on the
  player's own events, so pausing, playing or scrubbing anywhere clears or moves it. The
  negative control is that assertion: ignoring `paused` fails it exactly.
- **No new interface beyond the buttons.** No panel, no page, no dialog: the buttons sit with
  the sentence times the card already showed, because that is where a person looks when
  deciding whether the take is right.

Tests: 128/128, still 128 - the new checks live inside the real narration test rather than as
assertions of their own, since they exercise one path with one real WAV in one real browser.

What this does not settle: whether a person *understands* the voice. Hearing one sentence
conveniently is not the same as hearing it correctly, and the listening sheet is still empty;
`node voice/listening-test.mjs` remains the way to close that, and the card now makes the
smaller question - "does this line say what I wrote?" - cheap to answer by ear.

## Unreleased — a number in a script is said, not spelled out, 2026-11-27

Ordinary narration lines with numbers in them could not be made, or were made as different
sentences. Measured on the build this slice started from, with the real renderer:

| line | before | now |
| --- | --- | --- |
| `The train leaves at 8:30.` | **refused** — `8:30` is not letters or digits | eight thirty |
| `The house was built in 1990.` | "one nine nine zero" | nineteen ninety |
| `We sold 1,200 copies.` | **refused** | one thousand two hundred |
| `It costs $5.` | "five" — the unit vanished | five dollars |
| `Prices rose 40% last year.` | "four zero" | forty percent |
| `The 21st century began in 2001.` | **refused** | twenty first … two thousand one |

A creator does not meet a robotic take of their sentence in those cases; they meet a card that
cannot be generated, or one whose audio says a different sentence while the card shows theirs.

- **`voice/numbers.mjs` reads a numeral the way a person says it**: clock times, years
  (`1100`–`2999`, without a separator, not a round hundred), ordinals with the suffix checked
  against the number (`2st` is a typo, not a reading), decades, thousands separators, decimals,
  money (with its unit, and `$0.50` as fifty cents) and percentages.
- **It is a new frozen reading set, `cmudict-3`**, not an edit to an existing one. The
  digit-by-digit reading is what takes published before it sound like, so `rules-1`,
  `cmudict-1` and `cmudict-2` keep their reading to the sample: a sentence with no numeral in
  it renders **byte-identically** under `cmudict-3` and `cmudict-2`, and a `cmudict-2` take of a
  sentence containing a year still verifies through `voice/verify-take.mjs` and is named as
  `cmudict-2` rather than mislabelled.
- **The expansion happens in `tokenize()`, not `pronounce()`**, so `1,200` becomes four tokens
  and each word takes its own stress from its own dictionary entry. One token would have been
  stressed on its first syllable and nowhere else. Closing punctuation is lifted off before the
  numeral is read and put back on the last word - without that, a sentence-final `1990.` was
  refused while the same number mid-sentence worked.
- **Unknown shapes are still refused by name.** `km`, `ft`, `3/4/2024`, `1990-1995` and a
  mismatched ordinal suffix return no reading, and the render fails with the same message as
  before. A guessed date would be a sentence confidently about a different day.
- **The method guide and `voice/render.mjs --usage` say both halves**: the shapes that are read,
  and the shapes that are refused, so an agent writing a script does not assume `km` works.
- **Negative control:** disabling the numeral table and re-running the voice suite fails exactly
  the three numeral tests (the same reading, the speech render, and the older-take verification)
  and passes the other eighteen.
- **Tests: 114/114** with a usable Chromium (was 108/108). Six new in `test/numbers.test.mjs`.

Still unproven, and unchanged by this: nobody has listened. The tests measure a signal and
compare it with a script; they cannot say a person understood the sentence, and there is no
recogniser on this machine to stand in for one. `node voice/listening-test.mjs` is still the
way to settle it.
## Unreleased — an honest take whose record was rounded still verifies, and a wrong start is not a wrong script, 2026-11-27

A supervisor found a fourth case at the same entry point, and unlike the first three it was not
about *which* file was read: it was about what the check did with an honest one. A take of four
sentences, rendered by the old rules voice, with a copy of its own timeline whose starts and
durations were kept to **two decimal places** - `4.38` for `4.3835147`, which is exactly what
the card displays - was refused as "not the sound these words make", and the phrases were blamed
for a number that had merely been rounded.

- **The cause was structural, so the fix is too.** Phrases are joined with no gap: each start is
  exactly the sum of the renders before it, and the only thing in doubt is how many places the
  record was written to. `writtenSlack` derives the permitted half-place from the number's own
  written form - two decimals is 0.005 s, which is 110 samples at 22.05 kHz, while a value
  written to the sample is exact - capped at 0.05 s, because a whole-second record is a
  different claim rather than an imprecise one. Before this the search was ±1 sample.
- **The search is coarse then fine**, because the frame test at 1103 offsets was measured to take
  minutes: whole-phrase correlation finds the position, then the same frame test decides whether
  those words are there. An exact record is treated exactly as before - no coarse pass, ±1.
- **Nothing is loosened.** A phrase can only slide inside a rounding, and an edited one still
  disagrees frame for frame wherever it lands. The supervisor's own five-case control
  (`/var/tmp/hm-rounded-fix-review.WI9fmS`) passes: exact and rounded verify at 1.000, and a
  changed first word, a changed near-equal-length ending, and a start moved 40 ms are refused.
- **A refusal no longer blames the wrong phrase.** Explaining a take with the first reading table
  tried made an honest phrase look wrong when a *previous* phrase had been read differently - the
  supervisor's one-word edit reported phrases 1 and 3 when only phrase 1 differed. The
  explanation now comes from whichever table accounts for the most audio. It only chooses the
  wording; nothing is accepted on it.
- **A right-words-wrong-time record says so.** The supervisor's 40 ms case has correct words and
  a wrong start, and the old message accused the script. The file is now searched for the phrase,
  and an exact match elsewhere is reported as "the right words, but not where the timeline puts
  them … the start time written for this phrase is wrong" - a person told "the words are wrong"
  would rewrite a sentence that is already correct.
- **An accepted take says when it was realigned** ("2 of 4 phrase(s) were found up to 96 samples
  from where the record puts them: this timeline rounded its start times"), so a rounded record
  is never presented as an exact one.
- **Negative control:** restoring the ±1 window fails only the two new rounding tests, with the
  honest take refused; the other fifteen bind tests still pass.
- **Tests: 108/108** with a usable Chromium (was 104/104). Four new, and each covers a way the
  two things can be confused: a rounded record that must verify, the precision rule itself, a
  realignment that is accepted inside a rounding and refused outside it, and the two messages
  that must never be swapped.

## Unreleased — a refused fallback says which take it picked, 2026-11-27

A supervisor ran the third case against a real card and found the same command wrong in a
third way. Two takes and their timelines were copied into a directory with no workspace record
- an archive, or a card whose record was lost - and `node voice/verify-take.mjs <dir>` verified
**v9** while **v10** was the newest publish, and announced v9 as "the newest published take".
The cause was one call: the fallback sorted filenames as strings, where `v9-` comes after
`v10-`. Answering confidently about the wrong recording is exactly the failure the two earlier
fixes were for, so it is worth naming that a card reaching ten takes is enough to hit it.

- **The publish ordinal is compared as a number.** `ordinalOf` reads the `N` in `vN-`, and a
  file with no ordinal (an artifact from before publishing existed) sorts first rather than
  last, so it can never be mistaken for the newest take. Ten takes are covered by a test; two
  of them carry different words, so the report's own text shows which file was read.
- **The guess is as specific as what it replaces.** The line now names the file and what it
  chose among - "the newest published take (`v10-narration.wav`, of 10 takes on this card) was
  checked instead" - because "the newest take" is a claim this command has now been wrong
  about, and a reader must be able to check it at a glance. It still says it is not the take
  the card is showing, and still points at naming a WAV to choose deliberately.
- **Negative control:** restoring the string sort fails only the new test, with the supervisor's
  own shape of output (v9 verified, called the newest of ten).
- **Tests: 104/104** with a usable Chromium (was 103/103).


With the words right, the voice was still putting the primary stress on the first syllable of
every word, because `build-dict.mjs` threw the dictionary's stress marks away at build time.
Measured on the sample prose, **7 of its 44 multi-syllable words** were stressed on the wrong
syllable: `toward`, `without`, `before`, `about`, `machine`, `against`, `around` - `MA-chine`
and `a-ROUND` said as `MA-chine` and `A-round`. That is the other half of why a correct
sentence still sounded like a machine reading a list.

- **The stress marks are vendored, not invented.** `vendor/cmudict/stress.txt.gz` (35 KB) is
  built beside the pronunciations from the same public source by the same command, and holds
  the primary-stress pattern of 34,858 words - only those whose emphasis is *not* on the first
  syllable, because that is the only case where it changes the audio. Absence means exactly
  "first syllable", which is what the engine already did, so a word missing from the table is
  read as before rather than refused. A pattern is one digit per vowel, in the same order the
  engine derives syllables from the same phonemes, and a test checks that alignment against
  the dictionary word by word.
- **It is a new reading table, `cmudict-2`, and it is now the default.** Editing `cmudict-1`
  would retroactively make every take it made unreproducible - the exact defect fixed in the
  entry below, from the other direction. `rules-1` and `cmudict-1` still render **byte for
  byte** what they always did, pinned by hash over three texts at two rates.
- **`bindTake` tries every table for both an exact match and a rate-recovered one.** The
  recovery path used to search rates under the first table only; with a new default table that
  would have refused exactly the older takes it exists to save, so the loop is now one table at
  a time with both checks inside it. An honest `cmudict-1` take whose rate was rounded still
  verifies, and a mismatched recording still does not.
- **`node voice/check-stress.mjs --wav take.wav --timeline take.json`** reads the emphasis back
  out of a published file. It re-renders every possible stress position and reports the one
  that reproduces the samples **exactly**, then compares it with the dictionary's mark - an
  identity, not a threshold. Exit status zero when every word agrees, four when the file was
  read but a word is stressed elsewhere, two when it could not be read. The first version was a
  heuristic that split the energy envelope and called the loudest piece stressed; measured
  against the dictionary it was simply wrong (one piece instead of two in `toward` and `about`;
  a loud `sh` outweighing `machine`'s vowel), so it was replaced, not tuned.
- **The card says when a take is older than the voice.** `evidence.currentReadings` is published
  beside `take.voice.matched`, so a reopened card reads "made with the cmudict-1 voice; this
  build reads with cmudict-2" for a take that verified under an older table, and says nothing
  for a current one. It is stated as a fact, never as a failure: the take passed every check.
- **Docs stop attributing the remaining gap to stress.** Pronunciation and primary stress are
  both the dictionary's now, so what a listener still has to overcome is the robotic timbre.
  Whether that emphasis is *audible to a person* is not claimed: it is the listener's judgement
  the listening test exists to record, and nobody has recorded it yet.
- **A published take keeps its own timeline, so `verify-take` finally works on a real card.**
  This was found by *running* the command this project documents against a real workspace: it
  answered "no WAV at …" for a card the canvas was playing, because the take lives under
  `versions/v1-narration.wav` and the timeline lived only in the attempt directory, which is
  dropped when the run succeeds. The fix copies it beside the take as
  `v2-narration.timeline.json`, and `voice/verify-take.mjs <node-dir>` now finds a published card
  as well as an attempt directory. The first attempt at the fix still failed - the sweep that
  clears unreferenced files in `versions/` deleted the copy moments later - so the sweep's own
  live-set rule keeps it, the same way `v2-prompt.txt` is kept. Re-running the walk prints
  `verifies … reading table: cmudict-2` on the published card, and `check-stress` on the same
  file reports 6 multi-syllable words with **0** stressed in the wrong place (`machine` and
  `about` on syllable two).
- **A supervisor ran it on a two-version card and found two more defects in `verify-take`.**
  With two takes published and the *first* restored, `node voice/verify-take.mjs <node-dir>`
  verified **v2** while the canvas was showing **v1**, because it sorted filenames and took the
  newest; and passing the selected `versions/v1-narration.wav` outright answered "no timeline"
  while `v1-narration.timeline.json` sat beside it. Both are worse than having no command: one
  answers confidently about a recording the person is not looking at, the other says an honest
  take records nothing. Now the directory case reads which take the card is *showing* from its
  own workspace record and says so ("this is the take the card is showing"), a named WAV is
  matched with its own record, and when the record cannot be read the fallback announces that
  it guessed ("NOT the take the card is showing: … the newest published take was checked
  instead").
- **An old recording is described only as far as the evidence goes.** A timeline written before
  `voice.readings` existed names no table; the report now says the table was *recovered* from
  the bytes ("predates the field … rules-1 is the one that reproduces these bytes exactly")
  rather than claiming the record said it, and adds "It is an older recording: this build reads
  with cmudict-2, so regenerating it would not sound the same. Either is a fair choice." That is
  the honest half of the question a creator actually has after a voice change.
- **Tests: 103/103** with a usable Chromium (was 95/95). Eight new: the stress table is aligned
  with the dictionary and only lists words that need it; the audio puts the emphasis on the
  syllable the dictionary names (with `cmudict-1` as the negative control, and audio this voice
  did not make refused rather than matched to the closest stress); and an older take verifies
  while its card can still say it was made by an older voice, with a mislabelled record
  reported as the claim it is. Reverting the synthesizer's one-line change fails the first and
  third of those.

## Unreleased — a pronunciation fix must not call yesterday's honest take a lie, 2026-11-27

A reviewer checked the candidate that shipped the pronunciation dictionary and found the
one thing that build had not been asked: what happens to the takes people already have.
They recorded "Science can change the way a machine works." through the ordinary entry point
on the previous revision, then checked the same WAV and timeline on the new one, where it was
**refused** - "phrase 1 (...) is 3.71s of speech, but the timeline says it takes 3.52s".

The audio was honest. It was the rule engine's reading of those words, and the checker
re-rendered it with the dictionary and got a longer file. So an *improvement* in how the
voice pronounces turned every older recording into a false accusation about its own script -
and the better the pronunciation got, the more of a person's existing work would be declared
invalid. Reproduced here from the reviewer's own files: rendered through the pre-dictionary
engine the take reproduces at whole-file correlation 1.0000 and worst frame 1.000, to the
same 77,635 samples that were published.

- **The reading table is a versioned render setting, like rate and pitch.** `rules-1` is the
  pre-dictionary engine exactly as it shipped; `cmudict-1` is the dictionary's. A take records
  `voice.readings`, and `voice/lexicon.mjs` refuses an unknown table rather than defaulting to
  it - a field that explains the bytes must not be a field nothing enforces. Changing how a
  word is read from now on means adding a set, never editing one.
- **An older take verifies against every table the build has, and only on an exact
  reproduction.** A record that predates the field, or that names a table this build does not
  have, is re-rendered under each known table; it is accepted only when the worst frame agrees
  at the same threshold as before (0.5 recorded, 0.95 recovered). The words, their order, their
  start times and the file are all still required to be the same arrangement, so this does not
  reopen the reviewer's original defect: take A's audio under take B's timeline is still
  refused, and that case is pinned with the escape hatch open.
- **The evidence says both what the record claimed and what the audio is.** `voice.matched` -
  `{rate, pitch, readings}` - sits beside `voice.recorded`, and every accepted take reports it,
  so a card is never told its record was exact when the sound says otherwise. The canvas line
  adds "audio made with the rules-1 reading table, not cmudict-1" when the two differ, since a
  card made before a pronunciation fix would otherwise look identical to one made after it.
- **`node voice/verify-take.mjs <node-dir>`** answers "is this older card still honest?" -
  reopening a workspace deliberately does not re-check a take (one you approved should play
  tomorrow), so this is how a person asks instead of trusting. It runs the same `bindTake` the
  server refuses a bad take with, prints `verifies` plus the worst-frame agreement and the
  table that made the audio, or `DOES NOT VERIFY` plus the phrase and moment that disagree.
- **The frozen table is pinned to the shipped sample, not described.** 77,635 samples for that
  sentence, and the phonemes of `science`, `change`, `machine`, `colour` and `every` under both
  tables, so a later edit cannot quietly turn history into a lookalike that almost reproduces
  old audio and then fails the frame check.
- **Tests: 95/95** with a usable Chromium (was 91/91). Four new: an older take verifies while a
  foreign recording is still refused; an unknown table is refused where it is used; the frozen
  table is the engine that shipped; and the re-verify command on a directory, a mislabelled
  take, a stolen recording and a missing timeline.

## Unreleased — a take's words and a take's sound have to be the same take, 2026-11-27

A reviewer took two narrations of different sentences, both 3.291 s long to the sample, and
put one take's `timeline.json` beside the other take's WAV. The server accepted it and the
card reported the second sentence over the first one's audio. Nothing in the old check was
wired wrong: it compared the timeline with the file's *duration*, and duration cannot tell
two sentences of equal syllable count apart.

- **The published bytes are re-rendered from their own script, phrase by phrase, frame by
  frame.** Rendering is deterministic - the noise source is seeded from the words - so the
  server re-renders each of the timeline's phrases alone and compares it with the slice of
  the file the timeline places it at. The comparison is 25 ms frames, and the answer is the
  worst frame that carries sound, so no amount of identical opening can average a difference
  away. Measured: the same phrase **1.000**, a word changed **-0.344**, a phrase reworded at
  its end **-0.218**, an ending clause swapped **-0.297**; a phrase below **0.5** is refused.
  Both of the intermediate designs were caught by the same reviewer and are described below
  rather than quietly replaced. `timeline.json` records the rate and pitch it was rendered
  at, and an older timeline without them is still verified at the defaults rather than
  breaking workspaces written by the previous build.
- **Two takes with a shared beginning cannot be confused, at any length.** The reviewer's
  second report: two 32-second takes of the same twelve sentences, differing only in their
  last two clauses. The first version of this check compared the whole file, so the mixed
  take scored 0.896 on the strength of the eleven and a half seconds that were identical and
  was accepted. Per-phrase correlation was the same mistake one level down - a phrase
  reworded only at its end scored 0.940 - which is why the unit is now the frame. On the
  reviewer's own files the two honest takes score 1.000 on every phrase and the mixed take
  fails on exactly phrases 11 and 12, at seconds 30.15 and 30.83, with no honest sentence
  reported as wrong.
- **The frame unit is measured to be necessary, not chosen.** A word substituted for one of
  the same rendered length cannot be caught by any duration check, and whole-phrase
  correlation would have published it: `wall` -> `hedge` renders to exactly the same number
  of samples and scores 0.62 whole-phrase against a 0.5 bar, while its worst frame is -0.567.
  Seven such substitutions were found in one sentence, every one accepted by the phrase-level
  measure and refused by the frame-level one. The test asserts both halves of that contrast,
  and the whole-phrase implementation was run against it and watched going red.
- **The tool's own take always verifies.** The reviewer's third report: `voice/render.mjs
  --rate 1.23456 --pitch 113.45678` wrote a timeline recording `1.235` / `113.457`, so the
  server re-rendered at the rounded speed and refused an honest take at 0.300 on its third
  phrase. The CLI now records the effective settings the samples were made with, at full
  precision, and verifies its own output through the same `bindTake` the server uses before
  returning it (exit 4, "a bug in the tool", if it ever fails). A record written by an older
  build to three decimals is *recovered* instead of refused: the recorded rate is treated as
  known only to its written precision, the search is confined to that interval, and a
  recovered take must reach 0.95 - a true rate measures ~0.99, a neighbouring one 0.76-0.88.
  Recovery also runs when a rounded record merely scraped past the bar at 0.89 against an
  exact 1.000, so a rounding cannot turn into a card that says "nearly these words".
- **A refusal says which kind of problem it is.** "The words differ" about an honest take
  sends a person after the wrong bug. When the audio is the claimed words at a nearby rate,
  the message now says the record's rate or pitch is wrong and the script is not.
- **A phrase's declared duration is checked too.** An interior phrase's slice is always the
  right number of samples whenever the file continues past it, so only the last phrase could
  ever run out of audio. The timeline's own `duration` is now compared with what its words
  render to, which is what catches a misdescribed middle of a take.
- **A narration may select from its material, but not invent.** Every spoken word must appear,
  in order, in the frozen text the card was given; words that are absent are named in the
  refusal. This is the check that stops an agent which "improved" the copy from publishing a
  fluent narration of something the card never said.
- **The card says which card it read.** Evidence carries `take.correlation` and
  `source: {id, artifact}`, so a reopened card reads `read from #2 lines.txt · matched 1.000`
  next to the numbers it already showed. That is the creator's requirement: the sentence over
  the player must be the sentence in the file, from the take it came from.
- **The docs stopped letting a measurement stand in for listening.** "Robotic but
  intelligible" was backed by formant counts and onset floors - real measurements of a
  signal, and not evidence that anyone understood a sentence. There is no recogniser or
  speech model on this machine, so the docs now say that plainly, give the command that
  produces a file to listen to, and record the defects a listener *would* hear as a different
  word and a measurement of the signal does not (`science` → "S-S-IY-N-S", `moved` →
  "M-AA-V-EH-D"). Those were found by comparing the readings with a dictionary, not by ear. `test/docs.test.mjs` pins
  both the removed phrase and the honest replacement, in both languages.

Tests: 75 → 86. `test/bind.test.mjs` is new and pins the swap, the reorder, the one-word
edit, the one-word edit at the end of a long phrase, a 30-second take with a swapped ending,
the length mismatch, a timeline that misstates its own speed, an invented word, the legacy
timeline, and the reviewer's rounding case in both directions (the tool's own take verifies
at full precision and through a record rounded to three decimals, while different words
hidden behind a rounded record are still refused). `voice/render.mjs` verifies its own output
before returning it, and that self-check was observed firing against a deliberately broken
record. `test/narration.test.mjs` gained the reviewer's case end to end through the
server, and its reopened-card assertions now check the source card and the correlation. Each
new guard was observed to fail its own test when disabled.

## Unreleased — a card's text can be heard, and the voice is measured rather than claimed, 2026-11-27

A creator put a line of text on one card and wanted to hear it on the next, then wanted the
voice inside a film. Nothing could speak: no `espeak`/`flite`/`piper`/`festival`, no shared TTS
library, no GGUF or ONNX model, npm couldn't reach anything, and the bundled Chromium reports
**zero** `speechSynthesis` voices. So the voice is written here.

- **`narration`, a new audio method, speaks with nothing installed.** `voice/` is a formant
  synthesizer in plain Node: a lexicon that spells words to phonemes, a pulse train through
  three resonators per vowel plus noise for fricatives, WAV I/O, and a measurement pass. It is
  robotic and it is intelligible; it says English words and digits and refuses (exit 2)
  anything it cannot spell rather than inventing a sound. It has no `requires`, so it is the
  default method for a new audio card - the card that previously defaulted to a binary that is
  not on this machine.
- **The card is checked against its own bytes before it is published, twice.** The
  `timeline.json` beside the WAV must describe *that* file - phrases contiguous, adding up to
  its real length, every word pronounceable by the shipped voice - and the file must measure
  as speech: periodic rather than noisy, a floor of syllable onsets for the words claimed, and
  more than one vowel region. `judge()` in `voice/render.mjs` owns the thresholds, and the
  server imports it, so the agent's `--check` and the server cannot disagree. An agent that
  writes a convincing JSON next to a file of noise produces no card.
- **Three real defects, each found by looking at the audio rather than the exit code.**
  A Chinese script rendered a **0-second WAV and exited 0** (tokens with no Latin letters were
  dropped silently); the synthesizer was a **square wave**, because a per-sample clamp
  flattened 75% of samples and a formant-shaped rasp passed a naive check; and onset
  detection **died on one digital-zero frame** of AAC padding, so a film's track measured 0
  onsets while its source WAV measured 14. All three are fixed and pinned by tests.
- **The onset check is a floor, and the docs say so.** This voice makes ~2 energy rises per
  syllable (38 onsets for 18 syllables). Tuning the test until it counted one per syllable
  would be fitting the threshold to its own answer. The real discriminator is the vowel
  count: a 220 Hz tone amplitude-modulated at 4 Hz gets 15 onsets and `voicedShare 1.00` and
  still fails, which is why `test/voice.test.mjs` pins tone, noise, sweep and silence.
- **A kept narration is provenance, not just a file.** The measured numbers and the phrase
  list are stored on the node and per version, round-tripped through `workspace.yml`, and
  printed on the card; after a server restart the card still says what was spoken and when.
- **A vertical slice test joins the two.** `test/narration.test.mjs` links a text card into an
  audio card, has the test agent run the *real* render and the *real* `--check`, renders a
  real Remotion film from that WAV, extracts the film's own audio track and measures it with
  the same judge, then restarts and reads the phrase record back. The only invented part is
  which words to read.
- **The documents follow the measurement, not the other way round.** Both READMEs and
  `project-status.md` said speech was never run and unproven; that stopped being true, so the
  claim was rewritten rather than deleted - `test/docs.test.mjs` now pins *both* halves: the
  offline voice is described as working and robotic, and a **natural** voice (`tts.cpp`,
  `bark.cpp`) stays documented-but-unrun. The method list went from six to seven, and the
  docs test compares that count with the registry instead of a typed number.
- **One test itself was wrong and is fixed.** `test/html-syntax.test.mjs` strips strings and
  template *text* before checking that every helper the canvas calls is declared. It ended a
  template at the first inner backtick, so the nested-template tooltip this change added made
  it report `render(` and `unknown(` as undeclared on a canvas that parses and runs. The
  stripper now recurses into `${...}` interpolations - which makes the check stronger, since
  a name used only inside one is now checked - and a new test pins that case with a
  deliberately broken script.
- Verified: **75/75** with a real Chromium. The voice's positives and negatives were observed
  on real files (`node voice/render.mjs --check` on the rendered WAV, and on a tone, noise,
  a sweep, silence, a 4 Hz AM tone and a 0-second file), the film's track was extracted with
  the bundled ffmpeg and measured, and the whole path was walked at the real entry point.

## Unreleased — the audio card can be used, and the docs stop contradicting themselves, 2026-11-27

A creator following the README to an audio card hit two failures and a set of documents that
disagreed with each other. Both were found by walking the documented path rather than by
running the suite.

- **The method list was filled once, when a card was built.** `fillMethods` ran only in
  `shell`, so switching a new text card to `audio` left `llm` in the dropdown - the offline
  `synth` method the README recommends could not be selected at all - while the server, which
  does know the type changed, would have run `bark.cpp`. The list is now rebuilt whenever the
  type can have changed, guarded on `type|method` so an unchanged card does not re-fetch.
- **A new audio card defaulted to the one method that cannot work.** The method list was
  sorted by name, so `bark.cpp` sorted first and became the default on a machine with no
  `~/bark.cpp`. A method now declares `requires: ["~/…"]`, the registry reports whether that
  path exists, and methods that can run are offered first. Methods whose tool is missing stay
  in the list - hiding them would make the guide unreachable for someone who has the binary -
  but are labelled `(needs a local install)`.
- **Pressing Generate on such a card failed about a binary, as if about the render.** It made
  an attempt directory and a run marker first, then reported the agent's message about a
  missing file. The server now refuses before creating anything, naming the missing path and
  the method that works instead.
- **The public documents contradicted each other and the code.** The front page said both
  "canvas usable, versions kept" and "no further development is planned"; the capability list
  said audio had no real-generation test while a later section reported a real 6-second WAV
  and a measured film; speech was listed as a working capability on a machine without either
  binary; `project-status.md` still said 38 cases and that the project was closed. All three
  are corrected, and **`test/docs.test.mjs` now pins them** — the stated test count against the
  suite's own declarations, the audio claim, speech never being presented as working, the
  project not being described as closed, and the method list matching the registry.
- **One claim narrowed to what is true.** This changelog said "nothing a run does can reach a
  file that sits next to the card". The clean-up cannot reach it, and that is what the four
  `test/attempts.test.mjs` cases show - but the agent is started with
  `HYPERMAKER_CARD_DIR` and `--sandbox danger-full-access`, so an agent that tidies that
  directory deletes the file and the run still reports success. Probed with a stand-in agent
  that removes exactly one file and nothing else: readable (`200`) before the run, gone
  (`404`) after. Recorded in the README, `project-status.md` and the earlier entry rather than
  left as an overstatement.
- Verified: **65/65** with a real Chromium. The two browser defects are negative-controlled
  by restoring each half (`.tmp/neg-methods.sh`: no refill on type change, alphabetical
  default) and watching the probe report disagreement; the five documentation claims by
  restoring each defect (`.tmp/neg-docs.sh`), where the first attempt showed two assertions
  could still pass - a control that wrote "Speech works" and one that dropped `synth` from the
  method list - so both were tightened until all seven go red. Walked at the real entry: a
  fresh canvas, an audio card switched from text, `synth` chosen and a WAV previewed
  (`.tmp/accept-docs.mjs`).

## Unreleased — trying again costs nothing you care about, and a refused run says why, 2026-11-27

A creator's normal path is not "generate once". It is try, fail, stop, retry, drop a
reference file next to the card, retry again. Three things were wrong with that path.

- **A failed retry could replace the take you had approved.** Adoption of a pre-publishing
  artifact copied it into `versions/` but left the card pointing at the old name - and
  that name is exactly where every agent renders. The first failure after upgrading
  showed the half-finished attempt on the card. Now the card is moved onto the copy
  before the agent starts, and the old file is only let go after that save has happened,
  so a server that stops in between still reopens onto something playable.
- **Discarded attempts accumulated forever.** Each failed or stopped run left its frozen
  material copies, its half render and its scratch in the card's folder: four thrown-away
  attempts grew one card from 5 files to 11, and the compaction notes for this repository
  had already recorded an unreferenced `versions/` copy per failure with no test. Each run
  now works in `attempts/<start>/`, which is dropped on success and bounded to the five
  most recent abandoned ones.
- **Clean-up was eating creators' own files.** The obvious fix - delete what appeared
  during a run - cannot tell a poster a person dropped in from an agent's output, and
  moving it to a quarantine bin is not much better: the path they knew stops working, and
  the bin itself gets pruned. That is why the two are now in different directories
  instead: **the harness's clean-up cannot reach a file that sits next to the card.** That
  is the whole claim, and it is the one this change earns - a run writes and is cleaned up
  under `attempts/`, so no rule of the harness has any business in the card's folder. It is
  not a boundary against the agent: the run is still started with `HYPERMAKER_CARD_DIR`
  pointing at that folder and `--sandbox danger-full-access`, so an agent that tidies its
  surroundings can delete the file and the run will report success. Probed, not assumed
  (`.tmp/probe-card-reach.mjs`, 2026-11-27: readable before the run, 404 after it).
- **A linked draft greyed out Generate and said nothing.** Linking an empty card into
  another and pressing Generate answered 400 with `path must be of type string, received
  null` - in the browser console only - and left an attempt directory and a run marker
  behind for a run that never started. The server now refuses with a sentence naming the
  card that has nothing in it (`Generate #2 first, or unlink it: …`), creates nothing,
  leaves the button usable, and shows the sentence both on the card and in a banner at the
  bottom of the window - a card can sit low enough that its own message is off-screen.
  Doing what the message says makes the same press work, and clears it.
- **A run may publish only what it wrote.** With a directory per run, an agent can no
  longer reach an earlier result by relative name; naming a file outside its own attempt
  directory (a kept version, for instance) is now a failure with the reason on the card.
- **What each take was asked survives the take.** The exact assembled prompt is kept next
  to the card and per published take (`versions/v2-prompt.txt`), alongside the script and
  the CLI invocation (`codex-command.json`). The sweep that bounds `versions/` first
  deleted those two files on the very next run, which is what the newest test now pins.
- Verified: **56/56** with a real Chromium, **61/61** with `test/docs.test.mjs` added - that
  file exists because this very entry's overstatement and three stale numbers elsewhere
  were found by a reader instead of by the suite. The three behaviours above each have a
  negative control that restores the old code and turns exactly that test red: adoption
  deleting before the save, the run writing into the card's directory with a deleting
  cleanup, no pruning, no prompt exclusion, no refusal, and a hidden notice. The journey
  was also walked at the real entry in a real browser: an old workspace opened, six
  failures/stops with a creator's own file present throughout, a restart, then the linked
  draft refusal and its successful retry - screenshots in `.tmp/accept-shots/`.

## Unreleased — two takes can be compared, and an unknown instruction stays unknown, 2026-11-27

- **Compare two takes side by side.** A `compare` button on the kept row opens both
versions of the card at once, each pane playing its own file, captioned with which
take it is and what it was asked for. Either side can be pointed at another version.
Closing leaves the card exactly as it was: comparing is looking, not choosing. Before
this the only way to compare was to swap the card and remember what it looked like.
- **A version from before prompts were recorded no longer inherits the newer take's
instruction.** Restoring it moved the bytes, the materials and (when known) the
prompt, but left `promptUsed` untouched - so the card showed the old picture while
claiming the instruction of the take it had just replaced. "No instruction recorded"
is a fact that travels with the version like any other. The draft in the box is still
kept, because a restore is not the moment to throw away what someone is writing.
- **The card says so when the instruction is unknown** - `asked for: unknown (kept
before prompts were recorded)` - instead of saying nothing, which read as agreement.
Each such version's tooltip says the same.
- Verified: **51/51** with a real Chromium. Both new rules are negative-controlled by
restoring the exact behaviour committed in 4939d98, which turns one test red, and by
hiding the unknown line, which turns the other red. The mixed-vintage case was also
walked at the real entry in a real browser with a hand-written old workspace: opening
on the newer take, typing a draft, clicking the old version (picture changes, badge
changes, card says unknown, draft intact), then going forward again (its instruction
returns to the box and the warning goes away). Two real Remotion renders were also
compared side by side and their decoded pixels checked - green on the card, blue in
the kept pane - so each pane really plays the file it names.

## Unreleased — a version keeps the instruction that made it, and takes are numbered, 2026-11-27

- **Going back to an earlier take now brings its words back with its picture.**
The card kept each version's bytes and the materials it was made from, but not
the prompt - so after restoring an earlier film the box still held the newer
prompt, and the next Generate silently redid the take the person thought they
were looking at. Building a card now records `promptUsed` (what the artifact on
screen was asked for), each kept version records its own `prompt`, and restoring
puts that prompt back in the box. A version kept before prompts were recorded has
none and is left unknown rather than filled in with today's words.
- **Editing the box no longer rewrites the history of the film already on screen.**
The record kept for the replaced version used to be read from the prompt box when
the next run *started*, so merely typing a new idea and pressing Generate
relabelled the approved take. The instruction now comes from what the run
actually ran.
- **The card says so when the box and the artifact disagree** - "asked for: …"
under the prompt while you type the next take, and on each kept version's
tooltip.
- **Two takes get different numbers.** Publishing numbered a version by
filename collision, so an agent that renders to a fresh path each run (which the
video method guide tells it to do) produced `v1-shot-a.mp4` and `v1-shot-b.mp4`:
two takes of one card, both labelled v1. The number is now the card's publish
ordinal, counted from `versions/`.
- Two bugs found while verifying this, both fixed: `workspace.yml` could not read
back a camelCase field at all (the parser's name pattern was `[a-z]+`, and it
dropped the line silently rather than failing), and one undefined name in the
canvas script - a helper declared inside another helper - took the whole page
down with no cards on it.
- Verified: **48/48** with a real Chromium, and the real entry walked in a browser
with two real Remotion renders: edit the box and the card still says what the
picture was made from, generate again and the card reads v2 with v1 kept, click
v1 and the picture, the badge, the box and the version row all agree. Four
negative controls: removing the restore step, the kept-version record, the
success record, the parser fix or either browser assertion each turns a test red.
The first version of the numbering test was green with the bug in place, because
it used a stand-in that always writes the same filename; it now uses one that
renders to a fresh path, as a real agent does.

## Unreleased — a stale file is refused at any speed, 2026-11-27

- **A run that hands back an untouched file is refused, even one second after
the previous run.** The check was "the artifact's modification time is not more
than a second older than this run started". That second was meant as slack for
timestamp granularity, but it was also a window in which the rule did not apply:
two runs closer together than the slack let the earlier file be published as a
new version, so changing a prompt and pressing Generate again right away produced
a duplicate version. The existing test waited 1.5s between runs, which put it on
the far side of the window and hid the case a person actually hits.
- The judgement is now "was this file written during this run", answered without
a clock: each file in the node directory is fingerprinted (device, inode, size,
nanosecond mtime/ctime) before the run, and the named artifact must no longer
match its fingerprint. Not being written is then a property of the file at any
speed.
- The opposite mistake is pinned too: a deterministic renderer that writes
identical bytes twice *did* write them, and must still produce a second version.
Content equality is deliberately not the test.
- Verified: 45/45 with a real Chromium. Both directions are negative-controlled -
disabling the rule makes the stale-file test red, and restoring the old clock
rule makes the back-to-back test red. The reproduction that started this (two
runs with no pause, one unchanged file, two "versions") fails after the fix and
published two versions before it.

## 0.1.0 — generation lifecycle and a real Codex run, 2026-11-27

A person can now stop a run, read why a run failed, and trust both after a
restart. One real Codex CLI run was taken through the app.

- **Stop.** A running card offers a Stop button, and `POST /api/cancel` ends the
  agent *and its process group* (agents spawn shells and renderers). Previously
  the only way out of a long run was to wait or restart the server.
- **One run per card.** A second Generate on a running card returns 409 instead
  of spawning a second agent into the same node directory.
- **Outcomes are stored.** `status` and `error` are persisted in `workspace.yml`.
  A failure or Stop now looks the same after a restart; before, the error lived
  only in memory, so a failed card reopened as a clean draft. A run still marked
  `running` when the workspace loads is reported as interrupted.
- **Visible reason.** The card shows the failure, including the agent's own last
  error message, rather than only `exited with code 1`. A missing CLI says to
  install Codex or set `CODEX_BIN` instead of `spawn codex ENOENT`. A card built
  on a fresh page load used to omit the error entirely; it is rendered in both
  paths now.
- Ctrl-C on the server cancels live agents so nothing keeps writing into a node
  directory after the server is gone.

Evidence and tests:

- `test/lifecycle.test.mjs` (6 cases) and `test/stop-ui.test.mjs` (2 browser
  cases) cover the above. Each assertion was checked by breaking the behaviour it
  protects — removing the 409, dropping the stored fields, removing the
  interrupted-run rule, and replacing the group kill with a child kill — and
  watching it go red. The first version of the Stop test passed vacuously
  because it cancelled before the agent had started; it now waits for the agent
  to actually be running, which is what exposed the real leak.
- Real CLI: one `codex exec` run (37 s) wrote and ran a script and returned a
  plain-text artifact the canvas previewed; Stop and a rejected model were also
  exercised against the real binary, and the rejected card showed the CLI's own
  message verbatim.
- `npm test` is 30/30 with a real Chromium (was 20/20 at the start of this round).

## 0.1.0 — canvas follow-up, 2026-11-26

User-visible canvas fixes, each found by walking the ordinary path in a real browser:

- Pan and zoom moved nothing: they called a `setView()` that was never defined.
- A finished drag kept following the pointer, and one drag could move several cards.
- Dropping a card anywhere but another card's title bar either linked anyway or
  failed to keep the new position.
- A covered card could not be raised: every card was appended fresh on each update
  and had no z-order.
- Link lines were drawn in viewport pixels and stayed put through pan and zoom.
- A right-button press on a card title bar dragged the card instead of reaching the
  link underneath, so a link running behind a header could not be unlinked.
- Changing a card's output type or quality threw on every change and failed silently.
- The prompt field lost focus and half-typed text on every server refresh.

Test changes:

- `test/fake-remotion-codex.mjs` could never run: it hard-coded
  `chromium.executablePath()`, a path that does not exist unless Playwright's own
  browser was downloaded, and no test referenced it. It now takes its browser from
  `HYPERMAKER_CHROME`/`CHROME_BIN` and fails loudly when that path is missing.
- New `test/media.test.mjs` renders a still image through Remotion for real and
  asserts the PNG signature plus the 320x180 image the canvas shows. It skips with
  a printed reason when no browser exists, and a fixture that writes text into a
  `.png` file makes it fail, so a green run means something was rendered.
- `test/media.test.mjs` now also renders a video: the same fixture with
  `REMOTION_TEST_VIDEO=1` bundles and calls `renderMedia` with h264 on its own
  server, and the test asserts the `ftyp`/`avc1`/`moov` container plus a
  `<video>` the browser decodes at 320x180 with a non-zero duration. The
  negative control (text written into a `.mp4` file) fails with
  `a text file must not pass as an ISO base media container`.
- `npm test` is 20/20 with a real Chromium (was 19/19). What remains unproven
  is that a realistic composition renders as intended: the render is real, the
  composition is the fixture's.

## 0.1.0 — 2026-08-31

- Experimental local-first artifact canvas release line.
- Supports filesystem-registered text, image, audio, and video generation flows.
- Includes deterministic tests and a Playwright browser test suite.

## Unreleased — the words are the dictionary's, and there is a way to hear the answer, 2026-11-27

The previous slice made the audio and the script provably the same take. A reviewer then asked
the product question that no amount of signal measurement answers: *open the real film - can I
understand the lines it needs me to understand?* Checking that honestly turned up a defect
bigger than the voice's timbre, and produced the first way for a person to answer the question
with a number instead of an opinion.

- **Pronunciation comes from a vendored pronunciation dictionary, not from spelling rules.**
  Measured over a paragraph of ordinary English, the rule engine read **30 of the 110 distinct
  words** differently from the dictionary: `science` as "S-S-IY-N-S", `machine` as "match-ain",
  `change` with no `j`, `music` as "M-AH-S-IH-K", `wanted` as "W-AE-N-T-EH-D", `building` as
  "B-UW-L-D-IH-NG". Each of those is a word a listener hears as a *different* word, and that is
  what makes a narration hard to follow - not the prosody. The readings now come from CMUdict
  (`vendor/cmudict/`, BSD, notice shipped, 124,087 words, `node voice/build-dict.mjs`
  regenerates it from a public `cmudict.dict`), loaded lazily so importing the module costs
  nothing. The rule engine stays as the fallback for names and coinages the dictionary lacks,
  because refusing every unknown name would make the voice useless for a creator's own script.
- **Every fixed word was shown to change the audio, not only the table.** A reading that changes
  in a table and not in the samples would be a cosmetic fix. Each of the 13 changed words was
  synthesised under both readings and the samples compared: all 13 differ, 0 identical. A word
  the dictionary lists with no vowel at all (`hmm` is `HH M`) is still refused rather than
  rendered as a click, and a word neither knows is refused by name.
- **Homographs are read the way narration uses them.** CMUdict lists `read` as "red" first and
  `live` as the adjective; a script means "reed" and the verb. A four-word table (`read`, `live`,
  `wind`, `close`) names the reading, and it is only allowed to name a reading the dictionary
  actually lists - a typo in it falls back instead of inventing a pronunciation. Homograph
  alternatives survive the compaction, so the choice is real rather than a lossy one-way import.
- **`node voice/check-pronunciation.mjs` is the measurement, not an example list.** Hand-picked
  examples show a defect exists; they cannot say whether a listener stumbles once or thirty
  times. The script compares the shipped readings with an independent dictionary (`--dict
  /path/to/cmudict.dict`) over prose and reports agreements, disagreements naming both readings,
  and words the voice cannot say at all - counted apart, because a limitation is not a wrong
  answer. Comparing the vendored table with itself would measure nothing, so the tool takes the
  outside dictionary as an argument and the test does exactly that with a dictionary written in
  the test.
- **`node voice/listening-test.mjs` is how a person answers the question.** It renders the real
  voice and a real h264 film carrying that audio, and writes a **blank** transcript sheet: one
  numbered line per sentence and no words. The script goes to `key.txt`, kept apart, and the
  film deliberately shows no caption from the script - the first version put the lines on
  screen, which hands the listener the answer the sheet exists to withhold. `--score` reports
  word accuracy against the filled sheet and names the misheard words. It scores by **sound**
  (`pronounce()` on both sides, so `color` for `colour` is a hit - spelling is not hearing) and
  it counts a blank line as missed rather than dropping it, because "I could not make that out"
  is the commonest real answer and must cost something. The tool has **not been answered by a
  person yet**; `docs/project-status.md` says so, and the number does not exist until one does.
- **Two defects in the tool found by running it, not by reasoning about it.** The film was
  declared silent because the peak of a float sample array was compared against the int16 scale
  (0.64 read as "silence"). The sheet parser swallowed an empty line's text into the next line,
  so one blank line invented a transcript and shifted every answer after it; the parser is now
  indexed by the line number written on the sheet. Both are pinned by tests that fill a sheet in.
- **Tests: 91/91** with a usable Chromium (was 86/86). New: dictionary completeness and
  renderable-symbol coverage, the regenerable table's kept/dropped counts, the measurement
  script's agreement and separation of unreadable words, the listening sheet containing no word
  of the script, and the scorer's sound-based comparison and blank-line accounting.
## Unreleased — a swapped picture is measured in the re-cut film's own pixels, and the model route was re-checked once, 2026-11-28

**A person asked to keep control of choosing and replacing the material a film is made of.** Choosing
was walked already: `+ File` brings their pictures onto a blank canvas and a film is cut from them.
Replacing was checked only at its HTTP endpoint - the card's bytes change, the link survives, the old
file is kept - and that is a different claim from the one a person makes when they judge the result:
*press Make again and the film shows the new picture*. This project has been bitten by exactly that
gap before, when a take's record named the right source while the published film showed another
picture; every check that reads the record passes that.

`test/story-replace-material.mjs` walks the gesture and measures the pixels. Blank canvas, two
pictures via `+ File`, a four-line two-act story, narration at 150 words a minute, a film of the two
pictures. Then a **third, visibly different picture is dropped on one of them** - a real `File`, a
real `DataTransfer`, a real `Drop` event at the card's own coordinates, which is the listener the
canvas actually has - and Make is pressed again with nothing re-wired. Decoded from the new film's
own frames:

| | act one | act two |
| --- | --- | --- |
| first film, against its own pictures | 0.909 (`dawn`) | 0.972 (`dusk`) |
| first film, against the other picture | 0.507 | 0.547 |
| re-cut film, against the picture just dropped | — | **0.905** (`nightferry`) |
| re-cut film, against the picture it replaced | 0.909 | **-0.056** (`dusk`) |

Both halves are asserted: the frame has to *start* matching the new picture by a margin and *stop*
matching the old one, because a scene that merely broke would satisfy only the second. The same walk
holds that the swapped card keeps the replaced file as one version with its bytes still on disk, that
the film's links are untouched, that the canvas says `Card #2 now holds ferry crossing at night.png`
and the film card's `next Generate uses ... (v1)` names the picture *and* the version the next press
would freeze, that the **narration is the same take byte for byte** (a picture swap costs no voice),
and that the earlier cut and the replaced picture are both still there to go back to. `npm test` is
**225/225**; the walk is run by hand like the other story walks, and its receipt is written to
`.tmp/story-replace-material/`.

**The first version of that probe was worthless and passing.** It replaced the picture with another
*identical* one and asserted success, which proved the plumbing (banner, kept version, surviving
link, a new cut) and nothing about what the film shows - the film could have gone on showing the old
bytes and every assertion would have passed. That is why the third drawing (`nightferry`: a much
lower horizon, empty sky where no caption sits, no headland, boat and gull at opposite ends) exists,
and why the decisive check decodes the film rather than reading its record. The pictures are drawn by
`test/harbour.mjs`, not photographed, so this establishes that the person's chosen bytes reach the
right scene, not that a photograph composes well; and no person has watched the result.

**The model route was re-checked, once, because the request asked for a film with real model
participation.** The answer is no on this host, and it is measured rather than assumed: the installed
`codex-cli 0.172.0` is not on `PATH` but runs, its `exec` succeeds as a command, and one
`exec --json` probe ended **exit 124 after 180 s** with `workspace routing discovery timed out` and
`failed to refresh available models: request timed out` - the same discovery failure recorded on this
date, not a reachable hostname and not a missing credential. There is no local runtime to fall back
on either (no `ollama`/`llama-server`/`vllm` binary, no `*.gguf`, nothing listening on the usual
ports). So the half of the request that needs a model cannot be delivered here, and no receipt claims
it: both walks run with an agent binary that is a probe which must never be called, and assert that
it was not. One probe was spent and not repeated. `docs/evidence/README.md` carries the table and says
this is a fact about the host, worth re-checking where discovery completes.
