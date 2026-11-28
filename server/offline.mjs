// The first take, and the first film, with no model in the path.
//
// WHY THIS EXISTS. Every method in `types/` until now handed the job to Codex: the agent read
// the guide, called `voice/render.mjs` or Remotion, and wrote a JSON line naming what it made.
// That is the right shape for a creative decision, and the wrong shape for the two decisions a
// first film does not actually contain. Reading a sentence out loud and putting a picture under
// it are mechanical: the words are already on the card, the voice ships in this repository, and
// the film is one audio track over one still. Pressing Generate for that used to require a Codex
// install with a working model route - and on this machine the route does not answer at all
// (see `docs/evidence/README.md`), so a person with a sentence and no account could not get a
// single playable film out of the canvas.
//
// So these two are methods the *server* runs. They are still methods: they appear in the same
// dropdown, they get the same run directory, the same guard over the card's files, the same
// `publish` under a fresh `v2-` name, the same kept versions and the same settling - because
// they are dispatched inside `/api/generate`, not beside it. The only thing that changes is
// what produces the bytes.
//
// WHAT IS NOT SIMPLIFIED. Neither path trusts itself:
//   * a narration is checked by `verifyNarration` exactly as an agent's take is - the timeline
//     must describe this WAV, the WAV must measure as speech, and every spoken word must be one
//     of the words the card was given;
//   * a film is checked by `verifyFilm`, which is a real video stream, a real duration, and an
//     embedded track that is loud *and* correlated with the narration the take says it used. A
//     render that came out silent is refused, which is the failure a real agent produced once
//     and every cheaper check passed. A captions-only cut instead must have no audio stream.
//
// A refusal is a sentence the person can act on, and it never publishes: the error goes back
// through the same branch that keeps the previous take on the card.
import { execFileSync, spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { wavSamples } from "../voice/wav.mjs";
import { audit } from "../voice/lexicon.mjs";
import { paceOf } from "../voice/synth.mjs";
import { engineStatus } from "../voice/engine.mjs";
import { isSilentActCount, planScenes } from "./film.mjs";
import { placePicture, placementNotice } from "./framing.mjs";

// A picture's real pixel size, from the file itself. The card records what the method claimed; this
// is what the bytes are, and the placement is computed from it because a wrong number here crops
// somebody's head.
function pictureSize(file) {
  const ffprobe = join(process.cwd(), "node_modules/@remotion/compositor-linux-x64-gnu/ffprobe");
  const probe = JSON.parse(execFileSync(ffprobe, ["-v", "error", "-print_format", "json", "-show_streams", file], { encoding: "utf8" }));
  const stream = (probe.streams || []).find(s => s.codec_type === "video");
  if (!stream) throw new Error(`${basename(file)} holds no picture stream, so it cannot be a scene`);
  return { width: Number(stream.width), height: Number(stream.height) };
}

// A Stop is a Stop, whether it arrived while a renderer was running or between two renders. The
// caller answers it with `cancelled` and the previous take intact, which is what every other
// stopped run does; typing it is what stops a Stop being reported as a failed render.
export class StoppedError extends Error {
  constructor(message = "Run stopped by the user") { super(message); this.stopped = true; this.name = "StoppedError"; }
}
export const isStopped = error => error instanceof StoppedError || error?.stopped === true;

// The words this card is asking to hear, one phrase per line.
//
// Two sources, in the order a person would expect: a linked text card, whose frozen copy is what
// this run was given, and otherwise the card's own prompt. Both are *material* - the same two
// places `materialText` reads - so the take can be checked for having added nothing. Blank lines
// are dropped rather than kept: the voice turns a line into a phrase, and an empty line would
// become a phrase with no words in it, which the timeline check refuses. A line with a symbol
// the voice cannot name is refused here, by name, before a render is spent.
export function scriptFor({ sources = [], prompt = "" }) {
  const text = sources.find(s => s.type === "text" && s.frozen && existsSync(s.frozen));
  const raw = text ? readFileSync(text.frozen, "utf8") : String(prompt || "");
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!lines.length) {
    throw new Error("There is nothing to read out loud yet: write a sentence in the prompt, or link a text card with the words. Nothing was rendered.");
  }
  const refused = [];
  for (const line of lines) {
    const checked = audit(line);
    if (!checked.unreadable.length) continue;
    const why = [...new Set(checked.reasons || [])];
    refused.push(`${[...new Set(checked.unreadable)].join(", ")}${why.length ? ` (${why.join("; ")})` : ""}`);
  }
  if (refused.length) {
    throw new Error(`This voice cannot say ${refused.join("; ")}. Spell it out in words in the script instead; nothing was rendered.`);
  }
  return { script: lines.join("\n"), from: text ? { id: Number(text.id), artifact: text.artifact } : null };
}

// Which mouth a NEW take should be made with. This is the one place the product opts in to a real
// speech engine, and it is deliberately opt-in rather than a change of default: a stored take is
// re-rendered from its own record, and a build that started speaking differently would make every
// take made before the change refuse to reproduce. The record is what keeps the two apart - a take
// made here says `engine: espeak-ng` and the ones before it say nothing, which means the built-in
// voice, and both keep verifying.
//
// When no engine is installed this returns null and the built-in formant voice speaks, exactly as
// it always has. That is not a fallback pretending to be a choice: a machine with no engine has no
// other voice, and the card says which one read the take so a person can see it.
let engineAsked = null;
export function voiceForNewTake() {
  if (engineAsked === null) {
    const status = engineStatus();
    // `voice` is verified by the engine module, not assumed, so an engine that runs but cannot say
    // the pinned voice does NOT become a take with `engineVoice: null` - that would ask the renderer
    // for an engine without saying which voice, and the answer would depend on the next default.
    // A machine in that state speaks with the built-in voice and its card says so, because the
    // alternative was a take that failed inside eSpeak with a version-shaped complaint.
    engineAsked = status.installed && status.voice ? { engine: status.name, engineVersion: status.version, engineVoice: status.voice } : null;
  }
  return engineAsked;
}

// The arguments that name WHICH ENGINE on the renderer's command line - the engine, its version and
// the voice inside it. Deliberately not the speed or the pitch: those are settings of a specific
// take, and a *new* take has none of them yet (it asks for a pace in words per minute and the
// renderer derives the speed). Mixing the two made a new take pass `--speed ""`, which the renderer
// rightly refused. A re-render of a recorded take does pass them, in `server/repace.mjs`, where the
// record is.
export function engineArgs(voice) {
  if (!voice?.engine) return [];
  return ["--engine", String(voice.engine), ...(voice.engineVersion ? ["--engine-version", String(voice.engineVersion)] : []), ...(voice.engineVoice ? ["--engine-voice", String(voice.engineVoice)] : [])];
}

// One child process for `voice/render.mjs`, cancellable, so Stop reaches the renderer the same
// way it reaches an agent. The renderer's own sentence is carried out rather than "Command
// failed": `200 words per minute is outside what this voice can do for this script` names both
// the limit and the pace the script reaches as written.
function render(args, cancelRef = {}) {
  return new Promise((done, fail) => {
    const child = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "pipe"], detached: true });
    cancelRef.child = child;
    let stdout = "", stderr = "";
    child.stdout.on("data", c => { stdout += c; });
    child.stderr.on("data", c => { stderr += c; });
    child.on("error", error => fail(error));
    child.on("close", (code, signal) => {
      cancelRef.child = null;
      if (cancelRef.stopped) return fail(new StoppedError());
      if (code === 0) return done({ stdout, stderr });
      const lines = stderr.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const useful = lines.find(l => /outside what this voice can do|no way to say|is a (currency|fraction|mathematical|unit)/.test(l))
        ?? lines.find(l => !/^\s*at |^node:internal|^\^+$/.test(l))
        ?? `the renderer exited with code ${code}${signal ? ` (${signal})` : ""}`;
      fail(new Error(useful));
    });
  });
}

// THE FIRST TAKE. `--wpm` is the pace a person set on the card before pressing Generate, so the
// first recording is at the pace they chose instead of at whatever an instruction in the prompt
// happened to produce. With no pace set the voice reads at its own ordinary speed, and the take
// records the pace it reached, so the card says a number either way.
//
// A `--wpm` the voice cannot reach is refused by the renderer before the WAV exists, so nothing
// is published at all; the sentence names the limit and the pace the script reaches as written.
export async function readAloud({ projectRoot, attemptDir, script, wpm = null, cancelRef = {} }) {
  const scriptFile = join(attemptDir, "script.txt");
  writeFileSync(scriptFile, `${script}\n`, "utf8");
  const out = join(attemptDir, "narration.wav"), timeline = join(attemptDir, "timeline.json");
  const args = [join(projectRoot || process.cwd(), "voice", "render.mjs"), "--file", scriptFile, "--out", out, "--timeline", timeline];
  // A new take speaks with the engine when this machine has one. `voiceForNewTake` decides once
  // per process; the take records what it got, so the card can say which voice spoke.
  args.push(...engineArgs(voiceForNewTake()));
  if (wpm != null) args.push("--wpm", String(wpm));
  await render(args, cancelRef);
  if (!existsSync(out) || !existsSync(timeline)) throw new Error("the renderer reported success but wrote no take");
  return { artifact: out, script: scriptFile, timeline: JSON.parse(readFileSync(timeline, "utf8")) };
}

// What a film's own record keeps: the pace it reads at, measured from the take it turns into a
// film rather than read back from the number that was asked for.
export function paceOfTimeline(timeline) {
  const phrases = Array.isArray(timeline?.phrases) ? timeline.phrases : [];
  const at = paceOf(phrases.map(p => ({ words: String(p.text || "").split(/\s+/).filter(Boolean).length, duration: Number(p.duration) || 0 })));
  return { wpm: Number(at.wpm.toFixed(1)), words: at.words, seconds: Number(at.seconds.toFixed(2)), ...(timeline?.pace?.askedWpm ? { askedWpm: Number(timeline.pace.askedWpm) } : {}) };
}

const chromePath = () => process.env.HYPERMAKER_CHROME || process.env.CHROME_BIN || null;

// One picture, made by the server, so that a film can have more than one scene without a model.
//
// This is the smallest honest version of an image method: a full-frame background with the words
// written on it, laid out so the film can put its caption band over the bottom third without
// covering the text. It contains no creative decision a person would miss - which picture to make
// is still theirs, and this draws the one they described in words.
//
// What makes it worth having is that it is *reproducible*: the same prompt at the same size renders
// byte-identical pixels (measured, 1.4 s per 1280x720 still), so a film's scene can be checked
// against the picture the film says it used. A method whose output changed per render could not be
// verified that way, and would quietly weaken the film check rather than fail it.
//
// The prompt is read as: first line title, remaining lines body. A card with no prompt gets its
// linked text card, so `text -> titlecard` is a card and its picture as much as a sentence typed by
// hand. Colours are derived from the words, so two cards with different words never look the same
// by accident - which is also what lets a film's scenes be told apart in a test.
export async function titleCard({ attemptDir, sources = [], prompt = "", width = 1280, height = 720, cancelRef = {} }) {
  const text = sources.find(s => s.type === "text" && s.frozen && existsSync(s.frozen));
  const raw = String((text ? readFileSync(text.frozen, "utf8") : prompt) || "").trim();
  if (!raw) throw new Error("This picture has nothing to say yet: type a line in the prompt, or link a text card with the words. Nothing was rendered.");
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const title = lines[0].slice(0, 90), body = lines.slice(1).join(" ").slice(0, 240);
  const chrome = chromePath();
  if (!chrome) throw new Error("Rendering a picture needs a browser for Remotion. Set HYPERMAKER_CHROME (or CHROME_BIN) to a Chromium build and press Generate again. Nothing was rendered.");
  if (!existsSync(chrome)) throw new Error(`HYPERMAKER_CHROME points at ${chrome}, which does not exist, so Remotion cannot start. Nothing was rendered.`);
  // A hue from the words themselves: stable for one line of text, different between two. This is
  // what a person sees as "the picture of that sentence" rather than a grey placeholder.
  let hash = 0;
  for (const ch of raw) hash = (hash * 31 + ch.codePointAt(0)) % 360;
  const hue = hash;
  const escape = s => JSON.stringify(String(s)).slice(1, -1).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const entry = join(attemptDir, "title-card.jsx");
  writeFileSync(entry, [
    "import React from 'react';",
    "import { AbsoluteFill, Composition, registerRoot } from 'remotion';",
    "const Card = () => (",
    `  <AbsoluteFill style={{ background: 'linear-gradient(135deg, hsl(${hue} 62% 18%), hsl(${(hue + 42) % 360} 74% 46%))' }}>`,
    "    <AbsoluteFill style={{ justifyContent: 'flex-start', padding: 88, gap: 28 }}>",
    `      <div style={{ color: '#f7f9fc', fontFamily: 'Arial, Helvetica, sans-serif', fontSize: 72, lineHeight: 1.1, maxWidth: '88%' }}>${escape(title)}</div>`,
    body ? `      <div style={{ color: 'rgba(247,249,252,0.82)', fontFamily: 'Arial, Helvetica, sans-serif', fontSize: 30, lineHeight: 1.35, maxWidth: '70%' }}>${escape(body)}</div>` : null,
    "    </AbsoluteFill>",
    "  </AbsoluteFill>",
    ");",
    `const Root = () => <Composition id="Card" component={Card} width={${width}} height={${height}} fps={30} durationInFrames={1} />;`,
    "registerRoot(Root);",
    ""
  ].filter(line => line !== null).join("\n"));
  const { bundle } = await import("@remotion/bundler");
  const { renderStill, selectComposition } = await import("@remotion/renderer");
  const browserArgs = { browserExecutable: chrome, chromiumOptions: { executablePath: chrome } };
  const buildDir = join(attemptDir, "build"), artifact = join(attemptDir, "card.png");
  try {
    const serveUrl = await bundle({ entryPoint: entry, rspack: true, outDir: buildDir });
    const composition = await selectComposition({ serveUrl, id: "Card", ...browserArgs });
    await renderStill({ serveUrl, composition, output: artifact, ...browserArgs });
  } catch (error) {
    if (cancelRef.stopped) throw new StoppedError();
    throw new Error(`the picture did not render: ${error.message}`);
  } finally {
    rmSync(buildDir, { recursive: true, force: true });
  }
  if (!existsSync(artifact) || statSync(artifact).size === 0) throw new Error("the renderer reported success but wrote no picture");
  // The composition goes beside the picture, for the same reason a film publishes its own: a record
  // of how the bytes look that can reproduce them, rather than a description of them.
  const script = join(attemptDir, "title-card-source.jsx");
  writeFileSync(script, [
    "// Written by the server for this picture and published beside it.",
    "// To re-render the same picture: bundle this file and render composition Card at 1280x720.",
    `// words: ${raw.split(/\r?\n/).filter(Boolean).length} line(s), ${raw.length} characters`,
    `// size: ${width}x${height}, one frame`,   
    ""
  ].join("\n") + readFileSync(entry, "utf8"), "utf8");
  return { artifact, script, width, height, title, words: raw };
}

// THE FIRST FILM. One linked picture is one scene: the pictures are laid one after another, each
// shown for as long as the narration speaks while it is on screen, and the cut between two of them
// is placed at a phrase boundary the voice actually made. The duration is the soundtrack's own
// length, computed from its sample count and rate, because a fixed length is what cut the last half
// of a sentence off a film once and every cheap check still passed.
//
// Each scene is captioned with its own words rather than with the first line of the take. A film
// whose second picture is still captioned by the first sentence is a film that says one thing while
// showing another, and nothing in the record would show it - the caption is what a viewer reads
// while the picture is on screen.
//
// The `public/` and `build/` directories are inside the run directory, so nothing is written
// next to what a person keeps and the whole attempt is dropped with the run.
const CUT_FPS = 30;
const SILENT_MIN_SECONDS = 3;
const SILENT_MAX_SECONDS = 7;
const SILENT_CPS = 16;
const SILENT_MAX_CHARACTERS = SILENT_CPS * SILENT_MAX_SECONDS;

function planSilentCut({ text, pictures }) {
  const lines = readFileSync(text.frozen, "utf8").split(/\r\n|[\n\r\u2028\u2029]/).map(line => line.trim()).filter(Boolean);
  if (lines.length !== pictures.length) throw new Error(`This captions-only film has ${pictures.length} pictures but ${lines.length} nonblank script line${lines.length === 1 ? "" : "s"}. Edit the linked text card to give each picture one line, then press Make again. Nothing was rendered.`);
  let nextFrame = 0;
  const scenes = lines.map((caption, index) => {
    if (caption.length > SILENT_MAX_CHARACTERS) {
      throw new Error(`Caption ${index + 1} is too long to read in one act. Shorten line ${index + 1} to ${SILENT_MAX_CHARACTERS} characters or fewer, then press Make again. Nothing was rendered.`);
    }
    const start = nextFrame / CUT_FPS;
    nextFrame += Math.ceil(Math.max(SILENT_MIN_SECONDS, caption.length / SILENT_CPS) * CUT_FPS);
    return { index, start, end: nextFrame / CUT_FPS, picture: pictures[index], phrases: [], caption };
  });
  return { scenes, seconds: nextFrame / CUT_FPS, frames: nextFrame, title: lines[0] };
}

export async function firstCut({ attemptDir, sources = [], cancelRef = {} }) {
  const audio = sources.find(s => s.type === "audio" && s.frozen && existsSync(s.frozen)) ?? null;
  // The absence of an audio link is a choice; an unreadable linked take is not.
  const silent = !sources.some(s => s.type === "audio");
  if (!silent && !audio) {
    throw new Error("The linked soundtrack could not be read. Remake or unlink the audio card, then press Make again. Nothing was rendered.");
  }
  // A picture source this run *names* but cannot read is refused rather than skipped. The press is
  // already refused for a linked card whose file is gone (see `/api/generate`), and this is the same
  // rule one layer down: if a picture the run was given is unreadable, the honest answer is that the
  // film it would make is not the film that was asked for - not a film with one scene fewer. Losing
  // a scene quietly is the worst of the possibilities, because the result still looks finished.
  const wanted = sources.filter(s => s.type === "image");
  const unreadable = wanted.filter(s => !s.frozen || !existsSync(s.frozen));
  if (unreadable.length) {
    const named = unreadable.map(s => `#${s.id}${s.artifact ? ` (${s.artifact})` : " (no file)"}`).join(", ");
    throw new Error(`The picture ${named} could not be read, so this film would be made with ${unreadable.length === 1 ? "a scene" : "scenes"} missing. Regenerate or unlink ${unreadable.length === 1 ? "that picture" : "those pictures"}, then press again. Nothing was rendered.`);
  }
  const posters = wanted.filter(s => existsSync(s.frozen));
  const texts = sources.filter(s => s.type === "text");
  const words = texts.find(s => s.frozen && existsSync(s.frozen));
  if (silent && (texts.length !== 1 || !words || !isSilentActCount(posters.length) || sources.length !== posters.length + 1)) {
    throw new Error("For a captions-only film, link one script card and two or three pictures in act order. For a narrated film, link an audio card. Nothing was rendered.");
  }
  const silentCut = silent ? planSilentCut({ text: words, pictures: posters }) : null;
  const chrome = chromePath();
  if (!chrome) throw new Error("Rendering a film needs a browser for Remotion. Set HYPERMAKER_CHROME (or CHROME_BIN) to a Chromium build and press Generate again. Nothing was rendered.");
  if (!existsSync(chrome)) throw new Error(`HYPERMAKER_CHROME points at ${chrome}, which does not exist, so Remotion cannot start. Nothing was rendered.`);

  const wav = audio ? wavSamples(readFileSync(audio.frozen)) : null;
  const rate = wav?.rate ?? null;
  const seconds = silentCut ? silentCut.seconds : wav.samples.length / rate;
  const fps = CUT_FPS, durationInFrames = silentCut?.frames ?? Math.max(1, Math.ceil(seconds * fps));
  // The phrases are the take's own measured times. An older take has none; then the film is one
  // scene with the take's first line as its caption, which is exactly the film this method made
  // before there were scenes - stated as such rather than inferred.
  const phrases = Array.isArray(audio?.phrases) ? audio.phrases : [];
  const title = silentCut?.title ?? (words ? (readFileSync(words.frozen, "utf8").split(/\r?\n/).map(l => l.trim()).filter(Boolean)[0] || "").slice(0, 90) : "");
  // A picture that was already rendered as a scene and now differs from the one the film was cut
  // from is a different question - the cut uses the bytes it was given, and the record says which
  // take. What it must not do is decide by itself that fewer pictures are wanted.
  const scenes = silentCut?.scenes ?? planScenes({ pictures: posters, phrases, seconds });
  // More than one picture and no measured times: a cut nobody can justify. Distributing the
  // pictures evenly would put a seam in the middle of a spoken sentence and present it as a scene,
  // so it is refused with the thing that would fix it.
  if (scenes === null) {
    throw new Error(`This film has ${posters.length} pictures but its narration has no measured phrase times, so there is no place to cut that does not fall inside a sentence. Read the narration again with this build (Read again on the audio card), then press Generate. Nothing was rendered.`);
  }
  const shownScenes = scenes.length ? scenes : [{ index: 0, start: 0, end: seconds, picture: null, phrases: [], caption: title }];

  const publicDir = join(attemptDir, "public");
  mkdirSync(publicDir, { recursive: true });
  if (audio) copyFileSync(audio.frozen, join(publicDir, "track.wav"));
  // Every picture is copied under a name derived from its place, so the composition can name them
  // without a path from the workspace leaking into published bytes.
  const sceneFiles = shownScenes.map((scene, i) => {
    if (!scene.picture) return null;
    const ext = /\.(\w+)$/.exec(basename(scene.picture.frozen))?.[0] || ".png";
    const name = `scene-${i + 1}${ext}`;
    copyFileSync(scene.picture.frozen, join(publicDir, name));
    return name;
  });

  // The composition is written out per run rather than shipped as a template, because every part
  // of it is a fact about this attempt: which pictures, when each is on screen, and which words are
  // under them. Caption text enters the component as JSON data, never as JSX markup.
  const entry = join(attemptDir, "first-cut.jsx");
  // A scene is one picture, but the voice inside it is usually several sentences. A single caption
  // for the whole scene is unreadable when the scene holds eight seconds of speech: either it is
  // truncated to fit, or it stays on screen while three different sentences are spoken and the
  // viewer stops being able to tell which words are being said. So each scene carries *cues*, one per
  // measured phrase, and each cue is on screen from the moment its phrase starts until the next one
  // does. The reading time of a cue is therefore a fact about the narration, not a number someone
  // chose, and it is measured below rather than assumed.
  //
  // Cues tile the scene with no gaps on purpose: reading continues through the pause between two
  // sentences, and a caption that vanished in every gap would flicker.
  const cuesFor = scene => {
    const words = (scene.phrases || []).filter(p => String(p.text || "").trim() && Number.isFinite(Number(p.start)));
    const start = Number(scene.start) || 0, end = Number(scene.end) || start;
    if (!words.length) return scene.caption ? [{ from: 0, duration: Math.max(1, Math.round((end - start) * fps)), text: scene.caption }] : [];
    return words.map((phrase, i) => {
      const at = Math.max(start, Number(phrase.start));
      const until = i + 1 < words.length ? Math.max(at, Number(words[i + 1].start)) : Math.max(at, end);
      return { from: Math.max(0, Math.round((at - start) * fps)), duration: Math.max(1, Math.round((until - at) * fps)), text: String(phrase.text).trim(), at, until };
    });
  };
  // HOW EACH PICTURE SITS IN THE FRAME. A real report: a 640x700 portrait was filled into the
  // 1280x720 frame with `objectFit: cover`, and both people in it lost their heads and feet. The
  // rule and the arithmetic live in `server/framing.mjs`; here each picture is measured and placed
  // once, and the answer travels into the composition and onto the card, so what a scene keeps is a
  // fact rather than a surprise after the render.
  const placements = shownScenes.map((scene, i) => {
    if (!scene.picture) return null;
    const size = pictureSize(scene.picture.frozen);
    const place = placePicture(size, { width: 1280, height: 720 });
    return { source: size, ...place, notice: placementNotice(size, place) };
  });
  const sequence = shownScenes.map((scene, i) => ({
    from: Math.max(0, Math.round(scene.start * fps)),
    duration: Math.max(1, Math.round((scene.end - scene.start) * fps)),
    file: sceneFiles[i], caption: scene.caption, cues: cuesFor(scene).map(({ from, duration, text }) => ({ from, duration, text })),
    // `objectFit` and the crop the rule chose. `contain` shows the whole picture; `cover` fills the
    // frame and would crop, which is only chosen when the loss is a sliver.
    placement: placements[i] ? { fit: placements[i].fit, kept: Number(placements[i].kept.toFixed(3)) } : null,
  }));
  // What a viewer has to read, per cue: characters per second, measured from the cue's own on-screen
  // time. It is published with the film so the card can say whether the words are followable rather
  // than only that they are there - and so a test can hold the story to a number instead of an
  // impression. 20 characters a second is the upper end of what a reader tracks comfortably.
  const cues = sequence.flatMap((scene, s) => scene.cues.map(cue => ({
    scene: s,
    text: cue.text,
    seconds: Number((cue.duration / fps).toFixed(2)),
    charactersPerSecond: Number((cue.text.length / Math.max(0.01, cue.duration / fps)).toFixed(1))
  })));
  // A scene's frame range is derived from the same second values the checker measures against, so
  // "when scene 2 starts" has one answer in this program rather than two.
  writeFileSync(entry, [
    "import React from 'react';",
    `import { AbsoluteFill, ${audio ? 'Audio, ' : ''}Composition, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';`,
    `const SCENES = ${JSON.stringify(sequence, null, 2)};`,
    `const SILENT = ${silent};`,
    "// A cue is one measured phrase of the narration, on screen while it is spoken. The size steps",
    "// down for a long phrase, because a two-line caption at 44px runs off a 1280px frame and a",
    "// caption nobody can finish reading is not a caption. Nothing is ever shortened: the words on",
    "// screen are the words being said.",
    "const captionSize = text => text.length > 110 ? 32 : text.length > 76 ? 36 : text.length > 44 ? 40 : 44;",
    "const Scene = ({ file, cues, length, placement }) => {",
    "  const frame = useCurrentFrame();",
    "  const fade = SILENT ? 1 : interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });",
    "  const cue = cues.find(c => frame >= c.from && frame < c.from + c.duration) || cues[cues.length - 1];",
    "  // A picture that is not frame-shaped is shown WHOLE, with dark bars, because cropping a portrait",
    "  // to 16:9 took the heads and feet off a real one. Frame-shaped pictures still fill the frame.",
    "  return <AbsoluteFill style={{ background: '#0d0f13' }}>",
    "    {file ? <Img src={staticFile(file)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: placement === 'contain' ? 'contain' : 'cover' }} />",
    "      : <AbsoluteFill style={{ background: 'radial-gradient(circle at 30% 20%, #1d2733, #0d0f13 70%)' }} />}",
    "    <AbsoluteFill style={{ justifyContent: 'flex-end', padding: 56, background: 'linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0))', opacity: fade }}>",
    "      {cue ? <div style={{ color: '#f5f7fa', fontFamily: 'Arial, Helvetica, sans-serif', fontSize: captionSize(cue.text), lineHeight: 1.22, maxWidth: '88%', textShadow: '0 2px 12px rgba(0,0,0,0.75)', ...(SILENT ? { alignSelf: 'flex-start', overflowWrap: 'anywhere', background: 'rgba(0,0,0,0.85)', padding: '6px 14px' } : {}) }}>{cue.text}</div> : null}",
    "    </AbsoluteFill>",
    "  </AbsoluteFill>;",
    "};",
    "const Film = () => <AbsoluteFill style={{ background: '#0d0f13' }}>",
    "  {SCENES.map((scene, i) => <Sequence key={i} from={scene.from} durationInFrames={scene.duration}><Scene file={scene.file} cues={scene.cues} length={scene.duration} placement={scene.placement?.fit} /></Sequence>)}",
    ...(audio ? ["  <Audio src={staticFile('track.wav')} />"] : []),
    "</AbsoluteFill>;",
    `const Root = () => <Composition id="Film" component={Film} width={1280} height={720} fps={${fps}} durationInFrames={${durationInFrames}} />;`,
    "registerRoot(Root);",
    ""
  ].join("\n"));

  const { bundle } = await import("@remotion/bundler");
  const { renderMedia, selectComposition, makeCancelSignal } = await import("@remotion/renderer");
  const browserArgs = { browserExecutable: chrome, chromiumOptions: { executablePath: chrome } };
  const buildDir = join(attemptDir, "build");
  const artifact = join(attemptDir, "film.mp4");
  // Remotion 4.0.513's own shape, checked against the installed package rather than assumed:
  // `makeCancelSignal()` returns `{cancelSignal, cancel}`, not the `[signal, cancel]` tuple this
  // line first destructured. That mistake is what stopped the first real film one frame in - the
  // narration had already been rendered and published, so the card showed a take and no film, and
  // the error was a TypeError about destructuring rather than anything to do with the render.
  const { cancelSignal, cancel: cancelRenderer } = makeCancelSignal();
  // Stop during a render has to reach the renderer, not only the next check after it: a film
  // takes seconds to minutes, which is exactly the window a person presses Stop in.
  cancelRef.cancelRenderer = cancelRenderer;
  try {
    const serveUrl = await bundle({ entryPoint: entry, publicDir, rspack: true, outDir: buildDir });
    const composition = await selectComposition({ serveUrl, id: "Film", ...browserArgs });
    await renderMedia({ serveUrl, composition, codec: "h264", outputLocation: artifact, ...(silent ? { muted: true } : { audioCodec: "aac" }), concurrency: 1, cancelSignal, ...browserArgs });
  } catch (error) {
    if (cancelRef.stopped) throw new StoppedError();
    throw new Error(`the film did not render: ${error.message}`);
  } finally {
    rmSync(buildDir, { recursive: true, force: true });
    cancelRef.cancelRenderer = null;
  }
  if (!existsSync(artifact) || statSync(artifact).size === 0) throw new Error("the renderer reported success but wrote no film");
  // What made the picture, kept beside the film: the composition itself, not a description of it.
  //
  // The first version published a file of comments naming the soundtrack, the length and the
  // poster, and a supervisor opened it expecting the render's source and found that the thing
  // that decided how the film looks was not in it at all - the actual JSX lived in the run
  // directory, which is dropped as soon as the run succeeds. A take whose record cannot reproduce
  // its own bytes is the failure the narration timeline exists to prevent, and the film had the
  // same hole in a place nobody had looked. The composition is small JSON-free JSX on purpose, so
  // saving it costs a few hundred bytes and answers "what made this film?" with the file itself.
  const script = join(attemptDir, "first-cut-source.jsx");
  const provenance = [
    "// Written by the server for this take and published beside the film it rendered.",
    "// To re-render the same picture: bundle this file with a publicDir holding",
    `// ${[...(audio ? ["track.wav"] : []), ...sceneFiles.filter(Boolean)].join(", ")}, then render composition Film.`,
    audio ? `// soundtrack: ${basename(audio.frozen)} (${seconds.toFixed(2)} s at ${rate} Hz)` : "// captions only: no soundtrack",
    `// ${fps} fps, ${durationInFrames} frames, 1280x720, h264 ${audio ? "with an AAC track" : "with no audio stream"}`,
    ...shownScenes.map((s, i) => `// scene ${i + 1}: ${s.start.toFixed(2)}-${s.end.toFixed(2)} s${sceneFiles[i] ? ` over ${sceneFiles[i]}` : ", no picture"}${placements[i] ? ` (${placements[i].source.width}x${placements[i].source.height}, ${placements[i].fit}, ${Math.round(placements[i].kept * 100)}% of it on screen)` : ""}${s.caption ? ` - "${s.caption}"` : ""}`),
    // The cues are the part a viewer actually reads, so the record names them with the time each is
    // on screen - the same facts the readability number in the card is computed from.
    ...cues.map(c => `// cue in scene ${c.scene + 1}: ${c.seconds}s on screen, ${c.charactersPerSecond} chars/s - "${c.text}"`),
    title ? `// title: ${title}` : "// no title: no linked text card",
    ""
  ].join("\n");
  writeFileSync(script, provenance + readFileSync(entry, "utf8"), "utf8");
  // The bundle's own entry is not kept: it is the same composition without the header, and two
  // copies of one source is how they drift. The published file is this one.
  return { artifact, script, seconds, frames: durationInFrames, rate, soundtrack: audio, poster: posters[0] ?? null, title, scenes: shownScenes, cues, placements };
}
