// The public documents drifted away from the code, and nothing noticed until a reader
// did. Three separate contradictions were found by reading on 2026-11-27:
//
//   * the README's own status line said `npm test` passes 51/51 while the suite was 56;
//   * the README said audio "is wired but not yet backed by a real-generation test"
//     in one section while a later section reported a real WAV and a measured film;
//   * `docs/project-status.md` and both READMEs still said no further development was
//     planned, on a branch that was actively changing the generation path.
//
// A promise in prose cannot go stale visibly, so the numbers and the claims that have a
// checkable answer are checked here instead. This is deliberately narrow: it pins the
// facts that a reader is misled by when they rot, not the wording around them.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const root = process.cwd();
const doc = name => readFileSync(join(root, name), "utf8");

// The pages whose ids the guard below judges. This is the guard's own list, and nothing else feeds it.
// It used to be built from `docs`, the *link* test's list, plus an appended evidence index: a page
// could therefore leave the id guard by an edit made for a link reason. Owning the list makes that
// impossible without an edit here. The index is worth one more sentence, because the easy story about
// it is wrong: it used to be appended to a list that already ended with it, so the index *was* named
// twice - but the loop took `new Set([...docs, "docs/evidence/README.md"])`, and the Set deduped it.
// Its four ids were looked up once at the commit this replaces. The duplication had been real one
// round earlier, before that Set was written, which is why the old comment described a fault that had
// already been fixed; the repeat never reached a green build after it.
const ID_SCAN = ["README.md", "README.zh-CN.md", "docs/impl.md", "docs/design.md",
  "docs/project-status.md", "CHANGELOG.md", "docs/evidence/README.md",
  "docs/evidence/editable-handoff.md", "docs/evidence/narrated-handoff.md",
  "docs/evidence/press-word.md", "docs/evidence/prompt-box-race/receipt-4480.md",
  "docs/evidence/standalone-handoff.md", "docs/evidence/docs-id-guard/owning-the-list.md",
  "docs/evidence/captions-only.md", "docs/evidence/three-act-story.md",
  "docs/evidence/three-take-delivery.md"];

// The rest of the documents, recorded rather than left as an absence. A green build cannot tell "read
// and correct" from "never read", and that ambiguity is what let thirteen evidence pages sit outside
// this guard while its one coverage assertion still passed: eight print ids and three of those print
// digests no checkout can confirm, while five print no id at all and needed no entry. `DELIVERED`
// below adds no judged token at all: it names pages this guard does not read, so what it buys is a
// *countable* gap, not a smaller one. On 2026-12-01 the gap it counted was closed instead - the five
// pages that had been sitting in `UNREAD` moved into `ID_SCAN`, taking the judged tokens from 49 to
// 112 - because measuring showed they were readable after all (see the `UNREAD` note below). The
// receipt for that change is judged too, and had to be: writing its new section made it print ids, so
// the guard refused to leave it unclassified, and judging it is the right answer rather than listing
// it - a page of evidence about id resolution should pass the rule it describes. Each claim a list
// makes is checked, so neither can be padded:
//
//   DELIVERED - was: "the page prints the sha256 of a file a reader was handed (a film they downloaded
//     and played) that was never committed." No clone held those bytes, so neither rule below could
//     confirm such a digest. On 2026-12-01 that gap was closed instead of recorded - the four films
//     those three pages hash were committed under `docs/evidence/<page>/`, their bytes verified by
//     sha256 before and after the copy - so those digests are now ordinary committed-blob digests and
//     the pages are judged by the same rule as every other page. The list is now a word with nothing
//     in it, and the assertion below keeps it that way, for the reason measured: see the arm named
//     in the note under `UNREAD`.
//
//   UNREAD - a page that prints backticked ids and is read by nothing here. Named, but it has to be
//     empty, and the assertion below is what keeps it that way. The five pages here until 2026-12-01
//     were the last real gap, and closing it showed the gap was worth more than the record: all 62 of
//     their ids resolve from a clone of `master` alone, so reading them added judged tokens and no
//     failures (49 to 112), and a fabricated full sha256 appended to `press-word.md` left the build
//     green at 10 pass / 0 fail while they were unread but failed once they were judged. That is the
//     reason this list is now a word with nothing in it rather than a home for the next unread page:
//     "we did not read it" is not a fact about the tree, so nothing here could tell an honest gap from
//     a page quietly demoted out of the guard to get it green. Empty it cannot be used. `DELIVERED`
//     used to be described as the exemption that "avoids this by being checkable"; that was false, and
//     measured: moving `press-word.md` out of `ID_SCAN` into `DELIVERED` with an invented digest
//     appended to the page ran **10 pass / 0 fail**, because its two checks were that the digest is
//     printed on the page - which that same edit makes true - and that it is not a committed blob's
//     digest, which is trivially true of hex nobody ever committed. So it excused a token that
//     resolves to nothing, the exact failure this guard exists for. Committing the real bytes closed
//     the honest use of the list; the emptiness assertion closes the dishonest one. The receipt for this change is not
//     listed here, and it was tried both ways: as first written it printed no backticked id and this
//     case refused to list it, and once it quoted a token that token resolved - so it is neither a gap
//     nor an exemption, and leaving it out is the measurement rather than a tidier list.
const DELIVERED = new Map([]);
const UNREAD = [];

// The number the documents are allowed to state. Counted the same way `npm test`
// discovers them: every `test(...)`/`canvasTest(...)` declaration in test/*.test.mjs.
const declared = readdirSync(join(root, "test")).filter(f => f.endsWith(".test.mjs"))
  .flatMap(f => [...readFileSync(join(root, "test", f), "utf8").matchAll(/^\s*(?:canvasTest|test)\(/gm)]);

test("every document that states a test count states the real one", () => {
  const expected = declared.length;
  const docs = ["README.md", "README.zh-CN.md", "docs/project-status.md"];
  const stated = [];
  // A fraction only counts when the line it sits on is about this suite. The guard used to take
  // every `a/b` and failed the build on `3/3` for three targeted Remotion cases and on `7/10` for
  // a recogniser's word recovery - both true measurements, neither a test total. The trade-off is
  // deliberate: a rounding sentence that mentions neither `npm test` nor the suite nor cases
  // escapes the count check, and every document is written to name one of them beside its total.
  const SUITE = /(?:npm test|the suite|tests|cases)/i;
  for (const name of docs) {
    // `0:00 / 0:04` is a player timestamp, not a pass count, so the left side has to
    // be a standalone number rather than the tail of a clock reading.
    for (const m of doc(name).matchAll(/(?<![\d:])(\d+)\s*\/\s*(\d+)\b/g)) {
      const start = Math.max(0, doc(name).lastIndexOf("\n", m.index));
      const end = doc(name).indexOf("\n", m.index);
      const line = doc(name).slice(start, end === -1 ? undefined : end);
      if (!SUITE.test(line)) continue;
      stated.push({ name, text: m[0], n: Number(m[1]) });
    }
  }
  assert.ok(stated.length > 0, "the documents are expected to state how many tests pass");
  for (const s of stated) assert.equal(s.n, expected, `${s.name} states ${s.text} but the suite declares ${expected} tests`);
});

test("the documents do not claim audio has no real-generation evidence", () => {
  // `test/audio.test.mjs` does render a real 6-second WAV and asserts the player can
  // report its length, and one real CLI run produced a 4-second WAV. The stale sentence
  // survived both because nothing connected the claim to the test.
  for (const name of ["README.md", "README.zh-CN.md"]) {
    const text = doc(name);
    assert.doesNotMatch(text, /not yet backed by a real-generation test/, `${name} still says audio has no real-generation test`);
    assert.doesNotMatch(text, /还没有真实生成测试/, `${name} still says audio has no real-generation test`);
  }
});

test("speech is claimed only as far as it was measured", () => {
  // This test used to say "speech synthesis is never presented as something that works",
  // because `tts.cpp` and `bark.cpp` name binaries that are not on this machine and no
  // speech run had ever been taken. That fact changed: the `narration` method speaks with a
  // formant synthesizer in this repository (`voice/`), and both a real WAV and a film
  // carrying its audio have been measured. The claim is rewritten rather than deleted, and
  // it is not weakened - it now pins *both* halves, because each can rot on its own:
  //   * the working part must stay described as working, and attached to the audio
  //     capability bullet a reader uses to decide whether an audio card is usable;
  //   * the unproven part must stay unproven: `tts.cpp`/`bark.cpp` are still documented
  //     methods whose binaries are absent, and no natural-voice run exists.
  // A control that wrote "natural speech works out of the box" in the same breath would
  // still be caught by the negatives below.
  const en = doc("README.md"), zh = doc("README.zh-CN.md");
  // The exact sentences that were true before and are not true now. `tts.cpp`/`bark.cpp`
  // cover *a natural voice*, not speech as such, and the offline voice is not unavailable.
  assert.doesNotMatch(en, /`tts\.cpp`\/`bark\.cpp` cover speech/, "README.md presents speech as working");
  assert.doesNotMatch(zh, /`tts\.cpp` 或 `bark\.cpp` 方法生成/, "README.zh-CN.md presents speech as working");
  // Found by a negative control that left the word "robotic" in place while adding "speech
  // is unavailable out of the box" to the same bullet: every earlier assertion stayed green
  // on a document that contradicted itself in one sentence. A claim and its negation in the
  // same bullet is exactly the rot this file exists for.
  for (const [name, text] of [["README.md", en], ["README.zh-CN.md", zh]]) {
    assert.doesNotMatch(text, /speech is (?:not available|unavailable) out of the box/i, `${name} says speech is unavailable while shipping a voice`);
    assert.doesNotMatch(text, /Speech synthesis is (?:not proven|unproven)/i, `${name} says speech synthesis is unproven, though the offline voice is measured`);
    assert.doesNotMatch(text, /语音开箱不可用/, `${name} says speech is unavailable while shipping a voice`);
    assert.doesNotMatch(text, /语音合成没有证据/, `${name} says speech synthesis has no evidence`);
    assert.doesNotMatch(text, /speech synthesis has never run/i, `${name} says speech has never run`);
    assert.doesNotMatch(text, /语音从没真正跑过/, `${name} says speech has never run`);
  }
  // The honest statement has to be present, not merely the wrong one absent - and it has to
  // be attached to the capability bullet a reader uses to decide whether an audio card is
  // usable. Forbidding one exact old sentence was not enough: a negative control that wrote
  // "Speech works" in its place left an earlier version of this test (and the claim) green.
  const audioBullet = (text, marker) => text.split("\n").find(l => l.startsWith(marker)) || "";
  const bullet = audioBullet(en, "- Generate audio");
  // Both methods are named in that one bullet, so a reader learns the offline voice exists
  // and that it is robotic, before pressing Generate.
  assert.match(bullet, /`narration`/, "README.md's audio capability names the offline voice");
  assert.match(bullet, /robotic/i, "README.md's audio capability says the voice is robotic rather than natural");
  assert.match(bullet, /`tts\.cpp` and `bark\.cpp`/, "README.md still says the natural-voice methods need binaries");
  const zhBullet = audioBullet(zh, "- 音频有两条");
  assert.match(zhBullet, /`narration`/, "README.zh-CN.md's audio capability names the offline voice");
  assert.match(zhBullet, /机械/, "README.zh-CN.md says the voice is robotic rather than natural");
  assert.match(zhBullet, /`tts\.cpp`\/`bark\.cpp`/, "README.zh-CN.md still says the natural-voice methods need binaries");
  // Verification limits must keep the distinction: the offline voice is measured (with the
  // numbers a person can reproduce), and a *natural* voice is still unproven.
  assert.match(en, /\*\*Narration is measured, not asserted\.\*\*/, "README.md's Verification limits says what the voice check measures");
  assert.match(en, /no natural-voice run has been taken/, "README.md still says a natural voice has no evidence");
  assert.match(zh, /\*\*离线语音已经测过\*\*/, "README.zh-CN.md says in Verification limits that the offline voice was measured");
  assert.match(zh, /从未跑过一次自然嗓音/, "README.zh-CN.md still says a natural voice has never run");
  // The open-work list is where a reader checks what is *left* to do, and a second negative
  // control walked straight past it: replacing that item with "**Speech works.**" left every
  // assertion above green, because they all live in the capability bullet and in Verification
  // limits. The item is now pinned by name, so removing it fails rather than quietly
  // shrinking the list of what is unproven.
  assert.match(en, /^- \*\*A natural voice\.\*\*/m, "README.md's open work still names the natural voice as the missing piece");
  assert.match(zh, /^- \*\*自然嗓音。\*\*/m, "README.zh-CN.md's open work still names the natural voice as the missing piece");
});

test("the docs do not pass an acoustic measurement off as a listener understanding it", () => {
  // A reviewer pointed out the exact overclaim this pins shut: the README called the voice
  // "robotic but intelligible" and backed that with numbers about formants and syllable
  // onsets. Those numbers are real, and they are a measurement of a signal - they cannot
  // show that a person understood a sentence, and no recogniser exists on this machine to
  // say so either. Both languages now have to say which part is measured, and that judging
  // whether it is understandable is a person's job, with a command to do it.
  const en = doc("README.md"), zh = doc("README.zh-CN.md");
  // The removed wording: one word doing the work of an unrun listening test.
  assert.doesNotMatch(en, /robotic but intelligible/i, "README.md claims intelligibility outright");
  assert.doesNotMatch(zh, /机械但听得懂/, "README.zh-CN.md claims intelligibility outright");
  // And the honest replacement has to stay: the limit is named, and there is a way to check
  // it. A negative control that dropped the limitation but kept `--check` stayed green
  // until this was split into two assertions.
  assert.match(en, /no independent check has established that a listener understands it/i,
    "README.md says plainly that intelligibility was not independently tested");
  assert.match(zh, /“听不听得懂”没有人独立听过/, "README.zh-CN.md says plainly that nobody listened independently");
  // The way for a person to settle it must be runnable, not a promise to test it later.
  assert.match(en, /node voice\/render\.mjs --text/, "README.md gives a command that produces a file to listen to");
  assert.match(zh, /node voice\/render\.mjs --text/, "README.zh-CN.md gives a command that produces a file to listen to");
  // The binding a reviewer asked for, described where a reader trusts the card.
  assert.match(en, /must \*\*be that recording\*\*/, "README.md says the WAV is checked against its own script");
  assert.match(zh, /必须\*\*真的是那段录音\*\*/, "README.zh-CN.md says the WAV is checked against its own script");
});
test("the status documents agree on where the project stands", () => {
  // Two contradictory status blocks at the top of one README is what a reader met: an
  // "active, versions kept" line followed immediately by "no further development is
  // planned". Exactly one of those can be true.
  const status = doc("docs/project-status.md");
  assert.doesNotMatch(status, /No further development is planned/, "project-status.md still closes the project on a branch that is changing it");
  for (const name of ["README.md", "README.zh-CN.md"]) {
    const text = doc(name);
    assert.doesNotMatch(text, /no further development is planned/i, `${name} still says development has stopped`);
    assert.doesNotMatch(text, /不再计划开发/, `${name} still says development has stopped`);
  }
});

test("the docs credit the reading defects to the check that found them, not to a listener", () => {
  // The record of how the four wrong readings were found drifted twice: the README said
  // "two rounds of listening" and the changelog opened with "a listener heard four ordinary
  // lines". Neither happened. The lines were synthesized with the real reader and the words
  // it chose were compared with the sentence, which is enough to see a wrong amount without
  // hearing anything - and the difference matters, because "two rounds of listening" reads as
  // evidence that somebody understood the voice, which is exactly the claim this project
  // refuses to make. A listener still has to settle intelligibility, and no sheet is filled.
  const claims = [
    ["README.md", /rounds of listening|round of listening|listener heard/i],
    ["README.zh-CN.md", /实际试听|试听发现|听者听到|有人听过这几句/],
    ["docs/project-status.md", /listening round|rounds of listening|listener heard/i],
    ["CHANGELOG.md", /A listener heard|rounds of listening|round of listening/i],
  ];
  for (const [name, pattern] of claims) {
    const text = doc(name);
    // Only the newest changelog section is held to this: older entries describe earlier
    // wording and rewording them would rewrite history.
    const body = name === "CHANGELOG.md" ? text.split(/^## /m).slice(0, 2).join("## ") : text;
    for (const m of body.matchAll(new RegExp(pattern.source, "gi"))) {
      const line = body.slice(0, m.index).split("\n").length;
      assert.fail(`${name}:${line} credits the reading defects to listening ("${m[0]}"); they were found by synthesizing the lines and comparing the words with the sentence`);
    }
  }
  // And the honest attribution has to stay present, or a future edit could drop both the
  // overclaim and the correction and leave a silent gap.
  assert.match(doc("README.md"), /synthesized with the real reader/i,
    "README.md says how the wrong readings were actually found");
  assert.match(doc("README.zh-CN.md"), /都不是真人试听/,
    "README.zh-CN.md says the rounds were not listening sessions");
  assert.match(doc("CHANGELOG.md"), /No listening session was/i,
    "CHANGELOG.md says plainly that no listening session was involved");
});

test("the capability list matches the registry it describes", async () => {
  // The Chinese README listed five methods while the registry had six: `synth` was
  // added exactly because the speech binaries were missing, and the list that a reader
  // uses to decide whether an audio card is usable did not mention it. It then said six
  // when `narration` made seven, so the count follows the registry rather than a number
  // typed once: the loop below names every audio method, and the count is a multiplier.
  const { methodsFor, methodRegistry } = await import("../server/registry.mjs");
  const audio = methodsFor("audio").map(m => m.id).sort();
  // Every method in the registry, not only the audio ones, and the count stated in the
  // document is compared with what the registry actually holds. Typing "six" again was how
  // the count fell behind the first time.
  const all = [...new Set([...methodRegistry.values()].map(m => m.id))].sort();
  const words = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
  const counted = words[all.length];
  // The *registry line of the roadmap*, not the whole document: `synth` is also named in
  // prose further down, so searching the document let a control that dropped it from the
  // list stay green - the assertion and the claim had drifted apart.
  const line = doc("README.zh-CN.md").split("\n").find(l => l.includes("四种输出类型")) || "";
  assert.ok(line, "README.zh-CN.md still states the registry's size");
  for (const id of [...all, ...audio.filter(id => !all.includes(id))]) {
    assert.ok(line.includes(`\`${id}\``), `README.zh-CN.md's method list omits ${id}; it says: ${line}`);
  }
  assert.ok(new RegExp(`${counted}(?:个|种)方法`).test(line), `README.zh-CN.md's method count matches the registry (${all.length}); it says: ${line}`);
});

test("no document states a word error rate the suite does not stand behind", () => {
  // Why this exists. `npm test` was 223/223 while README.md stated the same walk's result two
  // different ways in two places - "26 of 30 words (WER 0.133)" in the capability list and "27 of 30
  // (WER 0.100)" under Verification limits - with no marker that one was history. Nothing caught it:
  // the count guard above reads pass counts, not measurements, and an independent review found the
  // contradiction by reading. A measured number is exactly the kind of claim that goes stale
  // silently, so the *current* claim is pinned here and any other figure has to be marked as
  // superseded.
  //
  // What is allowed:
  //   * 0.100 / 27 of 30 - the walk's present result, from the published film's own AAC track;
  //   * 0.043 / 66 of 69 - the eSpeak reference on the project's own corpus;
  //   * 0.116 - `en` and `en-gb` on that corpus;
  //   * 1.0 - the built-in voice, which is the defect;
  //   * an OLD figure only in a sentence that says it is old ("the first measurement read ...").
  // 0.30 joined this list with a different meaning, and the difference is the point: it is the
  // same recogniser on the *narrated handoff samples* - ten words, two sentences - where both cuts
  // recovered 7 of 10. Kept apart from 0.100 (27 of 30 on the project's own corpus) because a
  // reader who conflated them would think the voice regressed, or that the 30-word run had been
  // withdrawn. Both figures are current; they describe different audio. The guard below pins both
  // so neither can be quietly deleted to make the other look clean.
  const CURRENT = new Set(["0.100", "0.043", "0.116", "1.0", "1.00", "0.30"]);
  const OLD_MARKERS = /first (?:measurement|reading)|superseded|an earlier version|used to|was wrong|no longer|has been corrected|keeps? (?:its|the) (?:first|earlier)/i;
  const files = ["README.md", "README.zh-CN.md", "docs/project-status.md", "docs/evidence/README.md", "docs/evidence/voice-not-understood.md", "CHANGELOG.md"];
  for (const name of files) {
    const text = doc(name);
    for (const m of text.matchAll(/\bWER\s+(\d+\.\d+)/g)) {
      if (CURRENT.has(m[1])) continue;
      // The sentence the figure sits in decides. A changelog entry is history by construction, but
      // it still has to say so, because a reader takes the newest section as the present.
      const start = Math.max(0, text.lastIndexOf("\n", m.index));
      const end = text.indexOf("\n", m.index);
      const line = text.slice(start, end === -1 ? undefined : end);
      if (OLD_MARKERS.test(line)) continue;
      const where = text.slice(0, m.index).split("\n").length;
      assert.fail(`${name}:${where} states WER ${m[1]} as if it were current; the measured result is 0.100 (27 of 30 from the film's own track). Mark an old figure as old, or correct it.`);
    }
  }
  // And the present claim has to stay, in both languages and in the status document, or a future
  // edit could drop the number rather than fix it and leave the guard above trivially green.
  assert.match(doc("README.md"), /27 of 30 words \(WER 0\.100\)/, "README.md states the measured result");
  assert.match(doc("README.zh-CN.md"), /WER 0\.100/, "README.zh-CN.md states the measured result");
  assert.match(doc("docs/project-status.md"), /27 of 30 words \(WER 0\.100\)/, "project-status.md states the measured result");
  // The other half - that a machine without an engine is still not understood - must not be lost
  // while correcting the first. Measured, and the defect a reader most needs to know about.
  assert.match(doc("docs/project-status.md"), /WER 1\.0/, "the built-in voice's measurement is still stated");
  // The negative result on the handoff samples has to stay where a reader deciding whether to
  // accept that narration will meet it - on the evidence page itself, and in the changelog entry
  // that claims the handoff works. A future edit could delete the bad number and leave every
  // assertion above green, which is the failure mode this file exists for.
  assert.match(doc("docs/evidence/narrated-handoff.md"), /WER 0\.30/, "the handoff evidence still states its recognition result");
  assert.match(doc("CHANGELOG.md").split(/^## /m)[1], /WER 0\.30/, "the changelog entry states the recognition result rather than only the passing part");
});

test("every relative link in the public documents points at a file that exists", () => {
  // The narrated-handoff section was written in README.zh-CN.md before its evidence page was, and
  // shipped a link to `docs/evidence/narrated-handoff.md` that 404s for a reader. Nothing noticed:
  // `npm test` reads the prose and never follows it. A link is a promise about a file, so it can be
  // checked like one. Anchors are not resolved here - GitHub's slug rules are not worth re-deriving
  // - but a missing target is the failure a reader actually meets.
  // The same pages the id guard reads, copied so that either list can change for its own reasons.
  const docs = [...ID_SCAN];
  const missing = [];
  for (const name of docs) {
    for (const [, link] of doc(name).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:|mailto:|#)/.test(link)) continue;
      const path = link.split("#")[0];
      if (!path) continue;
      if (!existsSync(resolve(dirname(join(root, name)), path))) missing.push(`${name} -> ${link}`);
    }
  }
  assert.deepEqual(missing, [], `these links point at nothing: ${missing.join(", ")}`);
  // And the two READMEs have to describe the same handoffs: the English one documented the
  // captions-only route for a whole round while the Chinese one also documented the narrated route.
  // A reader of one language was told a film with a voice could be handed over and the other was not.
  const sections = text => [...text.matchAll(/^## (.+)$/gm)].map(m => m[1].trim());
  for (const wanted of [/hand off an editable short/i, /hand off a short with narration/i]) {
    assert.ok(sections(doc("README.md")).some(s => wanted.test(s)), `README.md has no section matching ${wanted}`);
  }
  assert.ok(sections(doc("README.zh-CN.md")).some(s => /交接有旁白的短片/.test(s)), "README.zh-CN.md has no narrated-handoff section");

  // A replay page makes a second promise of the same kind: that the commit it names contains the
  // script it tells you to run. A supervisor tried to re-verify the narrated handoff by following its
  // own page and could not - the page opened with "the baseline is public fixed commit 2a707fe", and
  // that commit predates `test/story-narrated-handoff.mjs`, so the command under it had nothing to
  // run. The page had named where the change landed rather than where a reader can check it. This
  // sits inside the link guard rather than as its own case on purpose: a guard is a check on the
  // prose, not a case someone wrote, and the suite total is pinned to a 232/232 receipt.
  for (const name of ["docs/evidence/narrated-handoff.md", "docs/evidence/editable-handoff.md"]) {
    const text = doc(name);
    for (const m of text.matchAll(/(?:基线|baseline)[^\n]{0,40}`?([0-9a-f]{7,40})`?/gi)) {
      const sha = m[1];
      // A page has to be able to record the mistake it fixed - "this page used to call 2a707fe its
      // baseline, and that commit has no script" - or a correction gets punished by its own guard.
      // Same rule as the word-error-rate guard above: the sentence decides, not the figure alone.
      const lineStart = Math.max(0, text.lastIndexOf("\n", m.index));
      const lineEnd = text.indexOf("\n", m.index);
      const line = text.slice(lineStart, lineEnd === -1 ? undefined : lineEnd);
      if (/(?:先前|旧|曾|写错|used to|previously|earlier|had written|was wrong|no longer)/i.test(line)) continue;
      // An export or a shallow clone may not carry the object; only judge what this checkout can see.
      try { execFileSync("git", ["cat-file", "-e", `${sha}^{commit}`], { stdio: "ignore" }); } catch { continue; }
      for (const script of new Set([...text.matchAll(/(test\/[\w-]+\.mjs)/g)].map(s => s[1]))) {
        let present = true;
        try { execFileSync("git", ["cat-file", "-e", `${sha}:${script}`], { stdio: "ignore" }); } catch { present = false; }
        assert.ok(present, `${name} names ${sha} as its baseline, but ${script} is not in that commit - a reader who checks it out cannot run the command the page gives`);
      }
    }
  }
  // A command a page tells you to run is a promise too, and this one broke the same day it was
  // written: the anonymous-check line was published as `git -c credential.helper= GIT_ASKPASS=...`,
  // which bash hands to git as an *argument*, so git answers "'GIT_ASKPASS=/bin/false' is not a
  // git command". `bash -n` cannot catch it - the line is valid shell that means something else.
  // What identifies it is position: an environment assignment is only an assignment as the first
  // word of a command (or after `export`/`env`); anywhere later it is an argument, whatever was
  // intended. Upper-case names only, so `git -c credential.helper=` is not mistaken for one.
  const COMMAND_DOCS = ["docs/evidence/narrated-handoff.md", "docs/evidence/editable-handoff.md", "docs/impl.md"];
  const ASSIGNMENT = /^[A-Z][A-Z0-9_]*=/;
  for (const name of COMMAND_DOCS) {
    const text = doc(name);
    for (const block of text.matchAll(/```(?:sh|bash)\n([\s\S]*?)```/g)) {
      // Join continuation lines first, or a `VAR=x \` at the end of a line looks like a command of
      // its own and the check passes on a line that is wrong.
      const lines = block[1].replace(/\\\n/g, " ").split("\n");
      for (const line of lines) {
        const code = line.replace(/(^|\s)#.*$/, "").trim();
        if (!code) continue;
        const words = code.split(/\s+/);
        const head = words[0];
        if (head === "export" || head === "env") continue;
        // A leading run of assignments is the correct form (`A=1 B=2 node app`), so it is skipped
        // rather than flagged: only an assignment appearing after the command itself is the bug.
        // Getting this wrong the first time flagged the page's own correct replay block, which is
        // how a guard teaches people to delete guards.
        let first = 0;
        while (first < words.length && ASSIGNMENT.test(words[first])) first++;
        if (first >= words.length) continue;
        for (const word of words.slice(first + 1)) {
          if (!ASSIGNMENT.test(word)) continue;
          assert.fail(`${name} runs \`${code}\`: ${word.split("=")[0]} is written after the command, so it is passed as an argument instead of set. Put the assignment before \`${head}\`, or use \`export\`.`);
        }
      }
    }
  }
  // The same kind of promise, one level up: a *result* printed beside a command. The replay page
  // answered the broken-command fix by printing the expected output of its own `ls-remote`, and
  // that expectation was the branch tip - so it was true for about an hour. A supervisor ran the
  // page's command verbatim from `/tmp` and got `3df2b75` where the page said `9a970f1`. A page
  // cannot publish an expectation it does not own, and nobody owns the tip: every merge moves it.
  // So: a command that queries a moving ref (`ls-remote ... refs/heads/…`, `rev-parse HEAD`,
  // `log -1`) may not carry an expected object id in its trailing comment, and a page showing one
  // has to say, inside the same block, that the value moves - and has to give a check that does
  // not move, or the reader is left with nothing to verify.
  //
  // Kept per line on purpose. A first version matched `rev-parse` and `HEAD` across a whole block,
  // which flags the receipt block in `docs/impl.md` - it verifies `$COMMIT` and merely *mentions*
  // HEAD in a comment - and a guard that fires on the correct form teaches people to delete it.
  const MOVING_REF = /ls-remote\b.*refs\/heads\/|\brev-parse\b[^|]*\bHEAD\b|\bgit log -1\b|\bgit show -s\b/;
  const ANY_OID = /\b[0-9a-f]{7,40}\b/;
  const MOVES_NOTE = /会过期|会随|moves|goes stale|stale after|will change/i;
  const FIXED_CHECK = /git cat-file -e [0-9a-f]{40}|merge-base --is-ancestor [0-9a-f]{40}/;
  for (const name of COMMAND_DOCS) {
    const text = doc(name);
    for (const block of text.matchAll(/```(?:sh|bash)\n([\s\S]*?)```/g)) {
      const joined = block[1].replace(/\\\n/g, " ");
      const lines = joined.split("\n");
      const codeOf = line => {
        const hash = line.search(/(^|\s)#/);
        return (hash === -1 ? line : line.slice(0, hash)).trim();
      };
      // A block shows a moving ref only when a line the reader would *run* does; a comment that
      // mentions `ls-remote` is prose, not a command.
      if (!lines.some(l => MOVING_REF.test(codeOf(l)))) continue;
      for (const line of lines) {
        const code = codeOf(line);
        const hash = line.search(/(^|\s)#/);
        const comment = hash === -1 ? "" : line.slice(hash);
        if (!code || !MOVING_REF.test(code)) continue;
        assert.doesNotMatch(comment, ANY_OID,
          `${name} runs \`${code}\` and states ${comment.match(ANY_OID)?.[0]} as the result. That ref moves on every merge; check a fixed object instead (\`git cat-file -e <sha>\`, \`git merge-base --is-ancestor <sha> HEAD\`), or record the output as a dated receipt outside the command.`);
      }
      // Keeping a head example is allowed only if the block itself warns that it goes stale. A control
      // that put the warning back into the surrounding prose while removing it from the block still
      // failed, which is why this reads the block rather than the document.
      assert.match(joined, MOVES_NOTE,
        `${name} shows a command against a moving ref but does not say the value moves - a reader will take it as the value to expect`);
      // And the honest replacement has to be in the same block. A control deleted the two fixed-object
      // lines and stayed green, because the regression section further down also runs `merge-base`;
      // the check matched a different block than the one a reader copies. Block-scoped now.
      const executed = lines.map(codeOf).join("\n");
      assert.match(executed, FIXED_CHECK,
        `${name} shows a moving-ref command but no fixed-object check beside it, so a reader who copies this block has no expectation that stays true`);
    }
  }

  // A third promise, and the one this project broke twice in one season: an id printed in the
  // prose is a claim that it can be looked up. One round's README cited a sha that an amend had
  // already removed, and one page cited `registry.test.mjs`, which is not a file here. Both read
  // fine and both dead-ended a reader who tried to check them.
  //
  // The rule is about values, not wording, because wording is what a writer games. A backticked
  // hex token in these documents has to be one of exactly two things:
  //   * an object a reader can reach in this repository (see below), which covers commit ids, tree
  //     ids and blob ids, abbreviated or full; or
  //   * the sha256 of bytes that were committed here at some point (`git cat-file --batch` over the
  //     history's blobs), which is what the evidence pages pin for films, drawings and pages.
  //
  // Reachable, not merely present, and the difference is the whole point. This was measured: a
  // commit that has been amended away still answers `git rev-parse --verify` and `git cat-file -e`
  // in the clone it was made in, because the object sits there until `gc` prunes it - while
  // `git rev-list --all --objects` never lists it. So a `rev-parse`-only check passes on the
  // author's machine and fails for every reader who clones, which is the exact shape of the
  // failure this guard exists for: a citation that looks verified to the person who wrote it.
  // Reachability is judged against every ref, so an object no branch contains is rejected however
  // much of it this particular checkout still has lying around.
  // Anything else is an id nobody can resolve. Note what is deliberately *not* here: no list of
  // which words make a sentence "about a revision". A first version gated on words like `commit`
  // and judged 11 of 42 tokens - a fabricated commit id in a sentence that merely said "the page"
  // would have passed, which is the defect wearing a different hat.
  //
  // `sha:path` is the form a reader actually runs (`git show aa70764:public/index.html`), so it is
  // checked as a path: the commit must exist *and* hold that file, or the command prints
  // "path does not exist in that commit".
  //
  // What is judged here is `ID_SCAN`, this case's own list; no other case can lengthen or shorten it.
  // A page that prints only a *media* digest - the sha256 of an mp4 or wav - is judged by the same rule
  // as any other id, with no third form and no exemption: a committed media file is a blob like any
  // other, so its sha256 is already in `trackedDigests` and a page naming it passes without a special
  // case. That is why the six mp4s under `docs/evidence/` needed no exemption, and why reading the five
  // pages holding them added 62 judged tokens and closed the last case where a fabricated digest could
  // sit in the tree while this guard stayed green.
  // The pages it does not judge are not left as an absence either: every markdown page in the checkout
  // is accounted for as judged, as carrying a digest no checkout can confirm, as a stated gap, or as
  // printing no id at all. The assertions below hold that classification to the tree, so no page can
  // become unjudged because another case edited its list, and no new page can arrive unclassified.
  const IDENTITY = /`([0-9a-f]{7,64})(?:…|\.\.\.)?`/g;
  const AT_PATH = /`([0-9a-f]{7,64}):([^`\s]+)`/g;
  const resolved = (args) => {
    try { execFileSync("git", args, { stdio: "ignore" }); return true; } catch { return false; }
  };
  // Hash every blob in history, not only the ones in `HEAD`, and 1,196 of them cost about 0.8 s
  // here. A HEAD-only version of this was wrong in a way that would have punished honesty: the
  // pre-fix page is pinned as the sha256 of `public/index.html` *as it was at `aa70764`*, so the
  // first later edit to that file would have turned an accurate sentence red. Hashing history
  // means a digest is accepted if the bytes it describes were ever committed - which is exactly
  // what an evidence page claims. The batch parse is one git call; doing it per token would run
  // git a few hundred times for the same answer.
  const trackedDigests = new Set();
  const blobs = [...new Set(execFileSync("git", ["rev-list", "--all", "--objects"], { maxBuffer: 1 << 28 })
    .toString("utf8").split("\n").filter(Boolean).map(l => l.split(" ")[0]))];
  if (blobs.length) {
    const batch = execFileSync("git", ["cat-file", "--batch"], { input: blobs.join("\n") + "\n", maxBuffer: 1 << 28 });
    let at = 0;
    while (at < batch.length) {
      const nl = batch.indexOf(0x0a, at);
      if (nl === -1) break;
      const head = batch.toString("utf8", at, nl).split(" ");
      if (head.length !== 3) break;
      const size = Number(head[2]);
      if (!Number.isInteger(size)) break;
      if (head[1] === "blob") trackedDigests.add(createHash("sha256").update(batch.subarray(nl + 1, nl + 1 + size)).digest("hex"));
      at = nl + 1 + size + 1;
    }
  }
  // Every object any ref can reach - commits, trees and blobs alike - as full ids. A token counts as
  // reachable when its text is a prefix of one of these, which is how git accepts an abbreviation.
  const reachable = execFileSync("git", ["rev-list", "--all", "--objects"], { maxBuffer: 1 << 28 })
    .toString("utf8").split("\n").filter(Boolean).map(l => l.split(" ")[0]);
  // The `sha:path` form additionally has to resolve as a path *within a reachable commit*; an
  // unreachable commit can still hold a perfectly real file, and a reader who clones cannot run it.
  const reachableCommits = execFileSync("git", ["rev-list", "--all"], { maxBuffer: 1 << 28 })
    .toString("utf8").split("\n").filter(Boolean);
  // The two faults a scan set can have are kept apart here, because the fixes pull against each
  // other. Judging the same page twice is not extra proof, it only reads like corroboration, but the
  // old union did *not* do that: it appended the evidence index to a `docs` list that already ended
  // with it and wrapped both in `new Set`, so the index was named twice and judged once. The duplicate
  // was real one round before that, and the Set is what ended it. Dropping the repeat then opened the
  // worse fault, which was measured: with the page dropped from the set and a fabricated id added, the case ran
  // green, exit 0. The old answer was one assertion naming that file. The answer now is the
  // classification below: a page cannot be in two lists, and it cannot be in none of them - so the
  // repeat and the omission have one cause each, and neither is a shorter list passing quietly.
  // The count that matters is `judged`, the array, not the log: node's reporter prints an entry more
  // than once per run, so a log count would overstate a duplicate instead of measuring it.
  // The classification is checked against the tree before any id is judged, because an unclassified
  // page is the fault this shape exists to stop: the old guard was green while ten evidence pages were
  // unread, and its one coverage assertion named a single file rather than the class. A page with ids
  // that is in none of the lists fails here, so it cannot go unjudged by default - and a page removed
  // from `ID_SCAN` has to be named in one of the records instead, which is a visible decision.
  // Every markdown page in the checkout, not only the evidence tree: a page holding ids that lives
  // outside `docs/` would otherwise be invisible to the classification, and deleting such a page from
  // `ID_SCAN` would shrink what is judged with nothing to notice it.
  const pages = [];
  const walk = dir => {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".tmp") continue;
      const path = dir === "." ? entry.name : join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".md")) pages.push(path.split("\\").join("/"));
    }
  };
  walk(".");
  // Whether a page prints an id at all is a fact about the page, measured here rather than asserted by
  // listing it. A page that prints none needs no entry, so neither list can be padded with blank pages
  // to look like a complete record of what this guard leaves alone.
  const printsAnId = name => {
    const text = doc(name);
    return [...text.matchAll(AT_PATH)].length + [...text.matchAll(IDENTITY)].length > 0;
  };
  const classified = new Map();
  for (const [bucket, names] of [["ID_SCAN", ID_SCAN], ["DELIVERED", [...DELIVERED.keys()]], ["UNREAD", UNREAD]]) {
    for (const name of names) {
      assert.ok(!classified.has(name), classified.get(name) === bucket
        ? `${name} is named twice in ${bucket}; a page is judged once, and a repeated name would report its ids twice`
        : `${name} is in both ${classified.get(name)} and ${bucket}; a page is judged or it is not, and one list has to win - decide which`);
      classified.set(name, bucket);
    }
  }
  const unaccounted = pages.filter(p => printsAnId(p) && !classified.has(p));
  assert.deepEqual(unaccounted, [],
    `these pages print ids and are in none of ID_SCAN, DELIVERED or UNREAD, so whether those ids are judged is an accident: ${unaccounted.join(", ")}`);
  const gone = [...classified.keys()].filter(p => !existsSync(join(root, p)));
  assert.deepEqual(gone, [],
    `these pages are classified but do not exist, so the classification describes a file that is gone: ${gone.join(", ")}`);
  // The two records name pages this guard does not judge, so each has to be a page that exists and is
  // markdown in this checkout; otherwise an entry could stand for a file that is elsewhere or gone while
  // still reading as a record of what is unchecked here.
  const strayed = [...DELIVERED.keys(), ...UNREAD].filter(p => !pages.includes(p));
  assert.deepEqual(strayed, [],
    `these pages are named as not-judged but are not markdown pages in this checkout: ${strayed.join(", ")}`);
  // A `DELIVERED` entry is the one exemption with a reason a checkout can confirm, so it is confirmed
  // in both directions: the digest must be on that page, and it must *not* be the digest of a committed
  // blob. The first stops the record drifting away from the page it describes; the second stops the
  // list being used to excuse a token that the digest rule below could have settled, which would turn a
  // statement about a delivered file into a place to hide a wrong id.
  for (const [name, digests] of DELIVERED) {
    assert.ok(!ID_SCAN.includes(name), `${name} is in ID_SCAN, so its ids are judged; its DELIVERED entry excuses nothing and is stale`);
    const text = doc(name);
    for (const digest of digests) {
      assert.ok(text.includes(digest), `DELIVERED says ${name} prints ${digest}, but it does not; fix the record, not the page`);
      assert.ok(!trackedDigests.has(digest),
        `DELIVERED calls ${digest} unconfirmable, but it is the sha256 of a committed blob, so it can be confirmed and this exemption hides a real check`);
    }
  }
  // And, like `UNREAD`, it has to be empty. The loop above is vacuous on an empty map, so without this
  // line the closure that committed the films could be undone by one entry and nothing would say so.
  // The reason is measured rather than argued: with `press-word.md` moved out of `ID_SCAN` and into
  // `DELIVERED` carrying an invented digest appended to the page, the suite ran 10 pass / 0 fail.
  // A page that has just failed the id rule can be made green again by calling it delivered. A future
  // page that genuinely cannot be read has to extend this assertion with its reason, which is a
  // decision in a diff instead of a word.
  assert.deepEqual([...DELIVERED], [],
    `DELIVERED is no longer an allowed state; these pages are excused from the id rule while the exemption excuses any hex at all: ${[...DELIVERED.keys()].join(", ")}`);
  // An `UNREAD` page has to print something, or the list would name files that leave nothing unjudged
  // and "unread" would stop meaning "a gap" and start meaning "blank".
  for (const name of UNREAD) {
    assert.ok(printsAnId(name), `${name} is listed as UNREAD, but it prints no backticked id, so nothing is being left unjudged`);
  }
  // And it has to be empty. This is not tidiness - it is the one escape a sweep of the list leaves
  // open, measured as an arm: with `editable-handoff.md` moved out of `ID_SCAN` and back into
  // `UNREAD`, both lists stay disjoint, every page stays classified, the page still prints ids, and
  // the suite ran 10 pass / 0 fail. Reading the same page and then putting it back is exactly how a
  // page that has just failed the id rule gets made green again, and no other assertion sees it,
  // because `UNREAD` makes no claim about ids that a live gap and a demotion would answer differently.
  // `DELIVERED` avoids this by being checkable - each digest must be printed and must not be a
  // committed blob. "Nobody read this" has no such check available: the tree looks the same either
  // way. So the exemption is closed rather than guarded. A future page that genuinely cannot be read
  // has to extend this assertion with its reason, which is a decision in a diff instead of a word.
  assert.deepEqual(UNREAD, [],
    `UNREAD is no longer an allowed state; these pages are read by nothing here while a sweep of the same ids is green: ${UNREAD.join(", ")}`);
  const unresolved = [];
  const judged = [];
  for (const name of ID_SCAN) {
    const text = doc(name);
    const lineOf = index => text.slice(0, index).split("\n").length;
    for (const m of text.matchAll(AT_PATH)) {
      const [, sha, path] = m;
      judged.push(`${name}\u0000${m.index}\u0000${m[0]}`);
      const commits = reachableCommits.filter(c => c.startsWith(sha));
      if (commits.some(c => resolved(["cat-file", "-e", `${c}:${path}`]))) continue;
      unresolved.push(`${name}:${lineOf(m.index)} \`${sha}:${path}\``);
    }
    for (const m of text.matchAll(IDENTITY)) {
      const token = m[1];
      judged.push(`${name}\u0000${m.index}\u0000${m[0]}`);
      if (reachable.some(oid => oid.startsWith(token))) continue;
      if (trackedDigests.has(token) || [...trackedDigests].some(d => d.startsWith(token))) continue;
      unresolved.push(`${name}:${lineOf(m.index)} \`${token}\``);
    }
  }
  assert.deepEqual(unresolved, [],
    `these ids are printed as things a reader can look up, but none of them is an object reachable from a ref here and none is the sha256 of committed bytes: ${unresolved.join(", ")}`);
  // The page this case was written for. The tree walk above already refuses a page that is classified
  // nowhere, but it would accept `docs/evidence/README.md` moved into `UNREAD` - an explicit edit whose
  // consequence is that the ids this guard exists for go unjudged. This line makes that edit red.
  assert.ok(ID_SCAN.includes("docs/evidence/README.md"),
    "the evidence index is not in the id guard's own scan set, so the ids it prints are not looked up by the case written for them");
  // And being in the set is not enough if the page holds nothing to read: a page with no id satisfies
  // every assertion above and proves nothing, so the index has to contribute at least one token.
  assert.ok(judged.some(j => j.startsWith("docs/evidence/README.md\u0000")),
    "the evidence index contributed no backticked id to the guard, so including it proved nothing");
  // One judgement per token. The set is deduped and its members are distinct by the classification
  // check, so this now guards a future edit rather than the duplicate that was there; counting the
  // array rather than the log matters because node's reporter prints an entry more than once per run,
  // and a duplicate reads like corroboration when it is only the same check twice.
  const repeats = judged.filter((j, i) => judged.indexOf(j) !== i);
  assert.deepEqual([...new Set(repeats)], [],
    `the same id was judged more than once, so its failure would be reported twice: ${[...new Set(repeats)].map(j => j.split("\u0000")[0]).join(", ")}`);
  // The guard is only as good as the two sides it compares against, and both are read from this
  // checkout. If either came back empty the loop above would have been satisfied by a vacuous
  // "nothing to compare", so each half has to prove it had something to work with.
  assert.ok(reachable.length > 0, "no object was reachable from any ref, so the id half of this guard proved nothing");
  assert.ok(reachableCommits.length > 0, "no reachable commit, so the sha:path half of this guard proved nothing");
  assert.ok(trackedDigests.size > 0, "no committed blob could be hashed, so the digest half of this guard proved nothing");
});
test("the suite total is stated the same way in the changelog as in the READMEs", () => {
  // The count guard above reads README.md, README.zh-CN.md and docs/project-status.md and stops
  // there, so `CHANGELOG.md` said "npm test is 220/220" while the suite declared 223 and the green
  // build said nothing. A changelog entry is history, but its newest section is read as the present,
  // so a total stated there is held to the same number.
  const declared = readdirSync(join(root, "test")).filter(f => f.endsWith(".test.mjs"))
    .flatMap(f => [...readFileSync(join(root, "test", f), "utf8").matchAll(/^\s*(?:canvasTest|test)\(/gm)]).length;
  const newest = doc("CHANGELOG.md").split(/^## /m)[1] ?? "";
  // Narrowed to statements about the suite. It used to treat *any* `a/b` in the newest section as a
  // test total, which is wrong twice over: the syllable `22/22` in a sentence about recordings and
  // `7/10` in a sentence about a recogniser are not claims about this suite, and a guard that fires
  // on them pushes a writer either to stop recording measurements or to drop the guard. The defect
  // this exists for was the phrase "npm test is 220/220", so the sentence has to be about the run.
  const SUITE = /(?:npm test|the suite|tests:|test run)/i;
  const lineAt = (text, index) => text.slice(Math.max(0, text.lastIndexOf("\n", index)), text.indexOf("\n", index) === -1 ? undefined : text.indexOf("\n", index));
  for (const m of newest.matchAll(/(\d+)\s*\/\s*(\d+)\b/g)) {
    if (!SUITE.test(lineAt(newest, m.index))) continue;
    assert.equal(Number(m[1]), declared, `CHANGELOG.md's newest section states ${m[0]} as a suite total but the suite declares ${declared} tests`);
  }
  // The same sentence can name the total without a fraction - "the suite declares 232 cases", or
  // "making the suite 232". The fraction loop above cannot see those, and a control that wrote a
  // wrong bare number stayed green: `232` has no slash to match. So the integer after a suite phrase
  // is held to the same count, in the newest section and in both READMEs, where the status line states
  // it the same way.
  for (const [name, text] of [["CHANGELOG.md", newest], ["README.md", doc("README.md")], ["README.zh-CN.md", doc("README.zh-CN.md")]]) {
    for (const m of text.matchAll(/(?:npm test|the suite|suite declares|declares)\s*(?:is|has|declares|declared|of)?\s*\**(\d+)\**?(?![\d/])/gi)) {
      assert.equal(Number(m[1]), declared, `${name} names ${m[1]} as the suite size but the suite declares ${declared}`);
    }
  }
});
