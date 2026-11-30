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

- **Five pages print ids and are read by nothing here**: `editable-handoff.md`, `narrated-handoff.md`,
  `press-word.md`, `prompt-box-race/receipt-4480.md`, `standalone-handoff.md`. Measured in a clean
  clone, every id on them resolves, so moving them into `ID_SCAN` would add judged tokens and no
  failures. That is exactly why it is a separate slice and not a line in this one; doing it here
  would change the judged set this change deliberately holds fixed.
- **This page is outside all three lists, and that took three attempts in different directions.**
  Written with prose only, it was offered to `UNREAD` and the guard **refused it** - no backticked
  token, so nothing would be left unread. Quoting a commit id in backticks made it a page that prints
  an id, and then *not* classifying it was the fault; the id resolves, so it was not a gap either.
  The resolution is that the page names the commit in words instead of in backticks, which puts it in
  the computed "nothing to read" category honestly rather than by exempting it. All three refusals
  are the rules working on the page that documents them, and the last one is the reason this page
  says "the commit before this slice" where a reader might expect an id.
- **The digests in `DELIVERED` are recorded, never checked.** Nothing on this machine can confirm the
  sha256 of a film that was downloaded and played but never committed. The list proves the *reason*
  for each exemption is real; it cannot prove the digest is right. Reading them into `ID_SCAN` would
  red on true sentences.
- **A page could still enter `UNREAD`.** That is a one-word edit that keeps every assertion green and
  leaves the page unread. The structural change makes omission impossible; demotion is still a
  decision someone has to make deliberately, and the list is where it becomes visible.
- **`ID_SCAN` itself can be shortened for a page outside the three lists**, by adding that page to
  `UNREAD` at the same time. Both edits are visible and both are recorded; neither is silent.

In one sentence: after this slice the guard can read one page too few only if a person names that
page in `UNREAD` or records its digests in `DELIVERED` - an edit to this file that shows up in a diff
- and never because a list kept for another purpose changed underneath it.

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
