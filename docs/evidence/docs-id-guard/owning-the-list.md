# The id guard owns its list, 2026-12-01

The id guard in `test/docs.test.mjs` checks that every backticked hex token in a set of public pages
is either an object reachable from a ref or the sha256 of committed bytes. It used to take that set
from another case: `docs` was the *relative-link* test's list, and the guard appended
`docs/evidence/README.md` to it. So the guard's coverage was a side effect of a list kept for a
different reason.

That left two faults, one of them live at the commit this replaces:

- The evidence index was in `docs` **and** appended, so the two lists had to agree. Its ids were
  *not* judged twice: the loop took the union through a `Set`, which deduped them, so at the commit
  this replaces four ids were looked up once. The duplication had been a real fault in an earlier
  round - the old file's own comment records that round measuring six mentions where three belong -
  and that `Set` ended it. So this bullet is how a page could leave the guard, not a live duplicate.
- The fault that *was* live: with the page dropped from the set and a fabricated id added to it, the
  case ran **green, exit 0**. The stop was one assertion naming that one file.

This slice changes who owns the list and nothing else. `ID_SCAN` is a literal in the same file; the
link test now copies it (`const docs = [...ID_SCAN]`) instead of lending it out.

## The judged tokens did not change, and that is measured

The claim "only ownership changed" is not an assertion here, it is a diff of two runs. Both
versions were instrumented at the point just before the duplicate check and made to fail with
`JSON.stringify(judged)`, then the arrays were compared:

```
final 49 judgements / 30 distinct (page, token) pairs
old   49 judgements / 30 distinct (page, token) pairs
same pair set = true
onlyNew=[]
onlyOld=[]
```

49 judgements on both sides, over the same 30 `(page, token)` pairs, with nothing added and nothing
removed. The unit is the pair and not the triple: this slice also added a section to `CHANGELOG.md`,
so every id below that insert has a different character offset while being the same id in the same
page. Comparing offsets reports nine changed lines in `CHANGELOG.md`, every one the same token moved
by 5,078 characters - an unchanged set looking changed, which is why the pair is the honest unit. The three files beside
this page are one judgement per line, `page | offset | token`, and each one can be re-derived:
re-run the two patterns over the seven pages as that commit holds them, sort by page then offset, and
the file comes back byte for byte. `judged-old.txt` is the commit before this slice.
`judged-new.txt` is the restructured test with no document edited yet, which is why its pages are
byte-identical to the old ones and the two dumps are identical line for line, offsets included.
`judged-final.txt` is the tree that ships this page, and the caption was wrong about that at first - see
below.

One correction, because the first published caption was false. `judged-final.txt` was not the shipped
tree's list: the same extraction was re-run over all 145 commits reachable from any ref and **none**
reproduced the file, so its caption named a provenance no clone could check - and a number nobody
could reproduce is not evidence. What it was taken from is not something I can now establish, and
guessing would repeat the fault. It is regenerated from the shipped tree for this commit, and the
numbers on it are measured: it differs from
`judged-new.txt` on nine lines, all in `CHANGELOG.md`, and on five distinct tokens, every one of them
already present in the new dump at a different offset. That is exactly the argument for the pair
as the unit - an offset diff calls this a changed set. The test of a receipt is whether a reader
can regenerate it: `judged-old.txt` and `judged-new.txt` both come back byte for byte from
the seven pages of the commit before this slice, and this file from the tree it ships in.

The repeat check keys on `page, offset, token`, which is unique by construction - two matches
cannot share an offset - so the only way it can fire is the same *page* being walked twice, and the
classification now refuses that outright. It is therefore a guard on a future edit rather than on
the data, and an earlier draft of this paragraph called the set "49 distinct out of 49", which was
true and proved nothing: distinctness of the triple is a property of how the array is built, not a
measurement. The pair is where a real duplicate would show, and 19 pair repeats exist legitimately -
the same token cited in several sentences - so a pair-keyed assertion would red on true pages. That
is why the check stays on the triple and why the section on the three assertions says it no longer
guards a live fault.

## The two D arms, verbatim

`D` is the arm that removes the evidence index from the set. Under the old structure it had three
parts, and two of them passed:

| Arm | What it changed | Old exit | Old message |
| --- | --- | --- | --- |
| D1 | dropped the page from the *link* test's list only | **0** | *(none - green)* |
| D2 | dropped the page from the guard's own appended entry only | **0** | *(none - green)* |
| D-full | dropped it from both | 1 | `the evidence index is not in the id guard's scan set, so ids printed there are never looked up` |

D1 and D2 are the measurement that matters: two of the three ways to shorten the set passed. Only
editing *both* lists at once was caught, and even then by a message about one file.

Under the new structure the same intent lands in a different place. Dropping the page from `ID_SCAN`
is no longer "a shorter scan set", it is "a page that is classified nowhere", and the failure comes
from the tree walk:

```
these pages print ids and are in none of ID_SCAN, DELIVERED or UNREAD, so whether those ids are
judged is an accident: docs/evidence/README.md
```

And the other way to lose it - keeping the tree happy by calling the page unread - fails at the one
assertion that survives for this page:

```
the evidence index is not in the id guard's own scan set, so the ids it prints are not looked up by
the case written for them
```

Those two are different failures. The old `D-full` complained that a name was missing from a list;
the new pair complains, in one case, that **no list claims the page** and, in the other, that the
page was **demoted to a gap**. The guard no longer relies on anybody having remembered to keep a
name; it relies on the page being in the tree.

## The three assertions, and why each one is still there

The old block ended with three checks about the evidence index. With an owned list, the question is
what each one now defends against:

1. **"the evidence index is not in the scan set"** - *kept.* Its job changed from *someone deleted
   it* (impossible to do silently now) to *someone demoted it to `UNREAD`*. That edit is legal by
   every other rule in the file - the classification stays total, the tree stays covered - and it
   leaves the ids this guard exists for unchecked. One line, one file, so it is kept as a lock on
   exactly that move.
2. **"contributed no backticked id"** - *kept.* A page can be in the list and hold nothing. That
   satisfies every other assertion in the file vacuously, so the guard would prove nothing about its
   own reason for existing while staying green. Measured: replacing the index with a stanza-less
   heading reds on this and nothing else.
3. **"the same id was judged more than once"** - *kept, and its status changed twice over.* It did not
   catch the named-twice index at the commit this replaces, because that union went through a `Set`; the
   fault had been real one round earlier and the `Set` is what ended it. Then the classification here
   made a same-page duplicate impossible anyway, since a page in two lists is refused outright. So it
   now asserts a property the structure guarantees, and it stays for the thing the *log* cannot do: node's
   reporter prints an entry more than once per run, so a log count would overstate a duplicate instead
   of measuring it - and when this check does fire, the message names the file rather than a count.

## Every page is classified, so "unread" is a number, not an absence

The set is still seven pages. What was missing was any statement about the rest of the tree, and a
green build cannot tell *read and correct* from *never read*. Every markdown page in the checkout is
now required to be in exactly one of:

- `ID_SCAN` - judged here;
- `DELIVERED` - prints the sha256 of a file handed to a reader that was never committed, so no clone
  can confirm it. Each entry names the exact digest, and each digest is checked to be printed by
  that page **and** to not be the digest of any committed blob. The second half stops the list being
  used to excuse a token the guard could have settled, which would turn a true statement about a
  delivered file into a hiding place for a wrong id;
- `UNREAD` - prints ids and is read by nothing here. A stated gap. Every page in it is checked to
  print at least one id, so the list cannot be padded with blank pages;
- or it prints no id at all, which is computed rather than listed, for the same reason.

A page with ids in none of these fails before any id is judged. A page named in a list but absent
from the tree fails too.

## In the arms, every assertion was made to fire

Green baseline first, then each control red on its own assertion and restored. Verbatim failure
text is in the `.log` files beside this page.

| Log | exit | The assertion it reaches |
| --- | --- | --- |
| `arm-new-a-green` | 0 | - |
| `arm-new-b-duplicate` | 1 | `docs/evidence/README.md is named twice in ID_SCAN; a page is judged once, and a repeated name would report its ids twice` |
| `arm-new-c-fabricated` | 1 | `these ids are printed as things a reader can look up ...: docs/evidence/README.md:237 'deadbeef'` |
| `arm-new-d-drop-from-set` | 1 | `these pages print ids and are in none of ID_SCAN, DELIVERED or UNREAD ...: docs/evidence/README.md` |
| `arm-new-d2-demote-to-unread` | 1 | `the evidence index is not in the id guard's own scan set, so the ids it prints are not looked up by the case written for them` |
| `arm-new-e-empty-index` | 1 | `the evidence index contributed no backticked id to the guard, so including it proved nothing` |
| `arm-new-f1-digest-not-on-page` | 1 | `DELIVERED says ... prints ..., but it does not; fix the record, not the page` |
| `arm-new-f2b-exemption-hides-check` | 1 | `DELIVERED calls ... unconfirmable, but it is the sha256 of a committed blob, so it can be confirmed and this exemption hides a real check` |
| `arm-new-f3-unread-no-id` | 1 | `docs/evidence/local-picture-cut.md is listed as UNREAD, but it prints no backticked id, so nothing is being left unjudged` |
| `arm-new-f4-gone-page` | 1 | `these pages are classified but do not exist, so the classification describes a file that is gone: docs/evidence/gone-page.md` |
| `arm-new-h-new-page` | 1 | `these pages print ids and are in none of ID_SCAN, DELIVERED or UNREAD ...: docs/evidence/brand-new.md` |
| `arm-old-d1-link-list-only` | **0** | *(nothing - this is the measurement)* |
| `arm-old-d2-union-only` | **0** | *(nothing - this is the measurement)* |
| `arm-old-d-full` | 1 | `the evidence index is not in the id guard's scan set, so ids printed there are never looked up` |

Arm H is the one the old structure had no answer for. A new evidence page printing a fabricated id
was previously invisible: it was not in the borrowed list and there was nothing that would notice a
page existing. It now fails on the day it is added.

Two of the old arms are kept because their exit code is the point rather than their text:
`arm-old-d1-link-list-only.log` and `arm-old-d2-union-only.log` both exit **0**. Those are the two
partial ways to shorten the set, and neither one was noticed. The full matrix is the table above.

**Three attempts were thrown away, not published.** A first attempt at the exemption controls put
the page in `DELIVERED` while it was already in `UNREAD`, so the case failed on "in both lists" and
never reached the exemption check; a second used a digest that was not printed on its page and
stopped one step early. `arm-new-f2b-...` is the one that finally reaches it with a digest that is
both printed and committed. Publishing the first two would have shown a red that proved something
other than what the table said, which is the failure this project already recorded once about a
negative control with a stray brace.

## What is still unchecked after this slice

The gap that remains, stated so it can be argued with:

- **The five pages this section used to list were read in the same delivery.** When this page was
  first written, `editable-handoff.md`, `narrated-handoff.md`, `press-word.md`,
  `prompt-box-race/receipt-4480.md` and `standalone-handoff.md` printed ids and were read by nothing
  here. Leaving them out was this section's opening claim and it was already out of date: the reach
  that had been promised as a "separate slice" was done, and all five are in `ID_SCAN` now. They are
  named here as paths, not in backticks, because a backticked token that does not resolve is exactly
  what the guard below is written to refuse.
- **This page is outside all three lists, and that took three attempts in different directions.**
  Written with prose only, it was offered to `UNREAD` and the guard **refused it** - no backticked
  token, so nothing would be left unread. Quoting a commit id in backticks made it a page that prints
  an id, and then *not* classifying it was the fault; the id resolves, so it was not a gap either.
  The resolution is that the page names the commit in words instead of in backticks, which puts it in
  the computed "nothing to read" category honestly rather than by exempting it. All three refusals
  are the rules working on the page that documents them, and the last one is the reason this page
  says "the commit before this slice" where a reader might expect an id.
- **The `DELIVERED` digests are now checked, because the bytes are in the tree.** This said
  "nothing on this machine can confirm the sha256 of a film that was downloaded and played but never
  committed", and that was true only because those four films were never committed. They are now:
  each sits under `docs/evidence/<page>/` named by the page that hashes it, so its digest is an
  ordinary committed-blob digest and the three pages are judged by the same rule as every other
  page. The bytes were verified by sha256 on both sides of the copy, and the guard reds if the
  `DELIVERED` exemption is kept for a digest it could settle.
- **A page could still enter `UNREAD`.** That was a one-word edit that kept every assertion green and
  left the page unread. **The sweep closed it**, after the arm below showed demotion still passed at
  10 pass / 0 fail. `UNREAD` is now asserted empty, so the exemption cannot be used at all; a page
  that genuinely cannot be read must extend that assertion with its reason.
- **`ID_SCAN` itself can still be shortened for a page outside the three lists**, by adding that page
  to `UNREAD` at the same time. Only the second half of that edit is still possible, and it now fails:
  a page moved back into `UNREAD` reds on "UNREAD is no longer an allowed state".

In one sentence: after this slice the guard reads one page too few only if you name a page in `ID_SCAN`
and then remove it, or if you edit the guard itself - and never because a list kept for another purpose
changed underneath it. **The sentence that used to stand here was false**, and the arm that showed it
is the reason this page says something different:

> A page moved into `DELIVERED` must name a digest it prints that is not a committed blob, so it cannot
> stand for a page with readable ids.

That was wrong in both halves. A page moved into `DELIVERED` *can* print the digest named there,
because the edit that demotes it can also add the line; and "not a committed blob's digest" is
trivially true of hexadecimal nobody ever committed. Measured in a clone of the commit before this
slice, with `press-word.md` moved out of `ID_SCAN` into `DELIVERED` and an invented digest appended
to the page: **10 pass / 0 fail**. The same edit appended a fabricated digest to a page already in
`DELIVERED` (`captions-only.md`, then `three-take-delivery.md`): **10 pass / 0 fail** each. So
`DELIVERED` was a live demotion route with the same shape as the one `UNREAD` had, and it was
described here as the exemption that "avoids this by being checkable". It does not; committing the
bytes and asserting the list empty is what makes it unexcisable, and after this slice all three of
those arms red on the id rule itself. The reading gap that was left open when this page was first
written has been closed rather than counted.

## Verification of this slice

```
node --test test/docs.test.mjs       10 pass / 0 fail        (same 10 as 0e1723c)
npm test                             232 declared / 178 pass / 54 skipped / 0 fail
```

The declared total is unchanged: no `test(...)` was added. Both numbers come from the committed
tree at the branch tip, and the full suite was run once on that tree.

## Two git traps, recorded in the tree

Both cost this slice time and neither failed loudly.

- `git checkout -- .` inside an arm script destroyed uncommitted work, twice - once the arm's own artifact
  and once the fix being measured. An arm script now snapshots the artifact to a path outside the repo
  and restores from there; reverting the tree is never the arm's cleanup step.
- `git worktree add` checks out a **detached** HEAD. A commit made there succeeds and leaves the named
  branch where it was, so a bundle or a push carries the old tip while the receipt says otherwise. The
  check that catches it is `git rev-parse master` compared with what the remote reports, after every
  push rather than before.

## 2026-12-01: the five unread pages were readable, so they were read

This page originally ended by counting a gap: five evidence pages printed ids that nothing here
looked up, and moving them in was "a reviewed change of its own". That change is this section. It
started as a different piece of work - whether a *media* sha256 needed a third rule - and the
measurement answered that question by making it unnecessary.

### The question was not the one it looked like

The premise was that media digests need a new form: "if the file exists, compare its sha256".
Two facts removed the need. Six mp4s are committed under `docs/evidence/`, and the sha256 of each
is already in `trackedDigests`, because the guard hashes **every blob any ref can reach** - a media
file is a blob like any other. So a page printing the digest of a committed mp4 was never outside
the rule; it was simply on a page the guard did not read. No third form was added, no exemption was
widened, and the four digests that genuinely cannot be confirmed stay in `DELIVERED` where they
already were.

The five pages that had been sitting in `UNREAD` are the ones holding those media statements: 62
backticked ids between them, every one resolving **from a clone of `master` alone** (0 unresolvable,
measured against `git rev-list master --objects`: 1,571 objects, 896 blobs hashed). So the five pages
were readable all along. Reading them took the judged tokens from **49 to 112**: 62 added from the
five pages, none removed and none duplicated, plus one more from this page, which began printing an
id the moment it quoted a commit and so had to be judged with the rest. The first run of the guard
after the sweep failed on exactly that - "these pages print ids and are in none of ID_SCAN,
DELIVERED or UNREAD: docs/evidence/docs-id-guard/owning-the-list.md" - which is the classification
catching its own author. And it turned up no failure in the ids themselves.

### The gap was worth more than the record of it

While the pages were unread, a fabricated full sha256 appended to `press-word.md` left the suite
green. That is the whole argument for closing the gap rather than listing it:

```
ID_SCAN as shipped (press-word in UNREAD)  10 pass / 0 fail
same fabricated digest, press-word judged   9 pass / 1 fail
  these ids are printed as things a reader can look up, but none of them is an object
  reachable from a ref here and none is the sha256 of committed bytes:
  docs/evidence/press-word.md:320 <the fabricated digest, quoted in full in arm-c-unread.log>
```

The invented digest is quoted in [arm-c-unread.log](arm-c-unread.log) rather than on this page,
and that is a rule working rather than a preference: a 64-character hex token in backticks is an
id this guard will judge, so a page *about* a fabricated digest would itself ship one and fail. A
`.log` is raw output and prose is not, which is why the earlier red runs live in `.log` files too.

The page was restored byte-exactly afterwards (`sha256 43441150…`), and the arm's own digest is
kept here rather than regenerated, so anyone can re-run the "before" half and get a green build.

### The escape the sweep left open, found by an arm

All five pages moved in, `UNREAD` emptied, suite green at 10 pass / 0 fail. Then the arms were run,
and one of them passed when it should not have. Moving `editable-handoff.md` out of `ID_SCAN` and
back into `UNREAD` satisfied every assertion: the lists stay disjoint, the page stays classified, it
still prints ids, and the build stayed green at 10 pass / 0 fail. That is exactly how a page that
has just failed the id rule gets made green again - read it, then put it back.

`UNREAD` is unlike `DELIVERED` in a way that matters: a `DELIVERED` entry makes claims a checkout
can check (the digest is printed, and is not a committed blob), while "nobody read this page" is
not a fact about the tree. The two states look identical from inside the checkout, so no assertion
can tell an honest gap from a quiet demotion. The answer is not a stronger check - there is nothing
to check - but closing the exemption: `UNREAD` is now asserted to be empty. A page that genuinely
cannot be read has to extend that assertion with its reason, which is a decision in a diff rather
than a word that turns the guard green.

### The five arms

Each splices one literal change into a saved copy, runs `node --test test/docs.test.mjs`, and
restores from the saved copy - never `git checkout`, for the reason in the last section.

| arm | change | result | assertion, verbatim |
| --- | --- | --- | --- |
| A | none | 10 pass / 0 fail | - |
| B | `press-word.md` named twice in `ID_SCAN` | 9 pass / 1 fail | `docs/evidence/press-word.md is named twice in ID_SCAN; a page is judged once, and a repeated name would report its ids twice` |
| C | fabricated sha256 appended to `press-word.md` | 9 pass / 1 fail | `these ids are printed as things a reader can look up, but none of them is an object reachable from a ref here and none is the sha256 of committed bytes: docs/evidence/press-word.md:320` (token in [arm-c-unread.log](arm-c-unread.log)) |
| D | `editable-handoff.md` dropped from `ID_SCAN` | 9 pass / 1 fail | `these pages print ids and are in none of ID_SCAN, DELIVERED or UNREAD, so whether those ids are judged is an accident: docs/evidence/editable-handoff.md` |
| E | `editable-handoff.md` demoted to `UNREAD` | 9 pass / 1 fail | `UNREAD is no longer an allowed state; these pages are read by nothing here while a sweep of the same ids is green: docs/evidence/editable-handoff.md` |

D is the one the previous slice was built around, and it moved. It used to red on "the evidence index
is not in the id guard's own scan set"; a page now leaves the set by the same route the old gap used,
and the classification sees it before any id is judged. E is the arm that was green before this
section was written.

### The condition for this sweep, as data

```
old: 7  new: 12
every old item still present: YES
added (5): editable-handoff.md, narrated-handoff.md, press-word.md,
           prompt-box-race/receipt-4480.md, standalone-handoff.md
removed (0)   duplicates in new list: 0   new == old ∪ added: true
```

### What this section changed outside `test/docs.test.mjs`

Correcting the two false sentences in #4571's receipt was not enough: the same claim was still in
`test/docs.test.mjs` itself, and my own sweep made two more statements false. All of them are now
corrected in the file that carries them:

- **"the index was named twice so its ids were judged twice."** False at the commit this replaces.
  The loop was `new Set([...docs, "docs/evidence/README.md"])` and the Set deduped, so the four ids
  were looked up once. The duplication had been real one round earlier, before that Set existed - the
  old comment described a fault that had already been fixed.
- **"the ids checked are the same seven pages as before this change."** True when written, false now.
  Twelve pages were judged after that sweep; 62 tokens were added. *Sixteen* are judged after the
  2026-12-01 follow-up that committed the delivered films, which adds eight more.
- **"`UNREAD` is a limit, listed so it can be counted and closed."** Still a fair description of
  intent, but it read as though the gap were acceptable, and the arms showed it was worth 62 tokens
  and one fabricated digest. The list is empty and asserted so.

### What was still unread when this page was written

**Superseded later the same day**, and left here because it is what this page claimed at the time.
The `DELIVERED` pages used to be the one place a wrong digest was undetectable here: `captions-only.md`,
`three-act-story.md` and `three-take-delivery.md` described films that were downloaded and played but
never committed, and no clone held those bytes. Then the list proved each exemption's *reason* was
real and that the digest was not one the guard could have settled; it could not prove the digest was
right. **That was the hole this page called narrowest, and the films are committed now**, so the
`DELIVERED` list is empty.

Two smaller limits remain and are not new: a shortened digest (`8c1f1418…`) is only matched against
*something* committed that starts with it, and nothing here checks whether the sentence around a
resolving id is true.
