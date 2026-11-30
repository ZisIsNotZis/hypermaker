// Blank canvas → two pictures + offline speech → hand off → change only pace.
// Run from the repo root. See docs/evidence/narrated-handoff.md for prerequisites.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { cpSync, existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { verifyFilm } from '../server/film.mjs';
import { engineStatus } from '../voice/engine.mjs';
import { harbourPng } from './harbour.mjs';
import { freePort, startServer, waitReady } from './server.mjs';

const root = process.cwd();
const chrome = process.env.HYPERMAKER_CHROME;
const engine = engineStatus();
assert.ok(chrome && existsSync(chrome), 'set HYPERMAKER_CHROME to a local executable');
assert.ok(engine.installed, 'install eSpeak NG or set HYPERMAKER_ESPEAK; no fallback in this replay');
const parent = resolve(process.env.STORY_OUT || join(root, '.tmp'));
mkdirSync(parent, { recursive: true });
const out = mkdtempSync(join(parent, 'narrated-handoff-'));
console.log(`Replay outputs: ${out}`);
const story = ['Blue ropes hold the boat.', 'A lamp guides it home.'];
const pictures = ['dawn', 'nightferry'].map((act, i) => {
  const path = join(out, `act-${i + 1}.png`);
  writeFileSync(path, harbourPng(act));
  return path;
});
const called = join(out, 'codex-called'), refuse = join(out, 'no-codex.mjs');
writeFileSync(refuse, `import {writeFileSync} from 'node:fs'; writeFileSync(${JSON.stringify(called)}, 'unexpected'); process.exit(1);`);
const env = { CODEX_BIN: refuse, HYPERMAKER_CHROME: chrome, HYPERMAKER_ESPEAK: engine.binary, NODE_ENV: 'development', HYPERMAKER_RESET_WORKSPACE: '0' };
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
function tree(dir, prefix = '') {
  return Object.fromEntries(readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const path = join(dir, e.name), key = join(prefix, e.name);
    return e.isDirectory() ? Object.entries(tree(path, key)) : [[key, sha(path)]];
  }));
}
let app, browser, page, port, base;
let workspace = join(out, 'Author project');
const external = [], errors = [];
const nodes = async () => (await (await fetch(`${base}/api/workspace`)).json()).nodes;
const node = async id => (await nodes())[id];
const card = id => page.locator(`.card[data-id="${id}"]`);
const file = (id, rel) => join(workspace, String(id), rel);
async function until(check, what, ms = 10000) {
  const deadline = Date.now() + ms;
  do {
    const value = await check();
    if (value) return value;
    await new Promise(r => setTimeout(r, 100));
  } while (Date.now() < deadline);
  assert.fail(`timed out: ${what}`);
}
async function open() {
  const previous = port;
  do { port = await freePort(); } while (port === previous);
  base = `http://127.0.0.1:${port}`;
  app = startServer({ cwd: root, port, env: { ...env, HYPERMAKER_WORKDIR: workspace } });
  await waitReady(port);
  browser = await chromium.launch({ executablePath: chrome, headless: true });
  page = await browser.newPage({ viewport: { width: 1536, height: 1000 } });
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/*', route => {
    const origin = new URL(route.request().url()).origin;
    if (origin === base) return route.continue();
    external.push(origin); return route.abort();
  });
  await page.goto(base);
}
async function stop() {
  if (!app || app.exitCode !== null || app.signalCode !== null) return;
  const exited = once(app, 'exit', { signal: AbortSignal.timeout(5000) });
  app.kill('SIGTERM');
  await exited;
  await assert.rejects(fetch(base), e => e.cause?.code === 'ECONNREFUSED');
}
async function add(x, y, type, method) {
  const old = new Set(Object.keys(await nodes()));
  await page.mouse.dblclick(x, y);
  const id = Number(await until(async () => Object.keys(await nodes()).find(id => !old.has(id)), `new ${type}`));
  if (type !== 'text') await card(id).getByLabel('Output type').selectOption(type);
  await until(async () => (await node(id)).method === method, `#${id} selects ${method}`);
  return id;
}
async function publish(id, name = 'Make') {
  const before = (await node(id)).artifact;
  await card(id).getByRole('button', { name, exact: true }).click();
  const n = await until(async () => {
    const n = await node(id);
    if (n.status === 'running') return false;
    assert.equal(n.error, null);
    return n.artifact && n.artifact !== before && n;
  }, `#${id} publishes`, 180000);
  console.log(`Published #${id}: ${n.artifact}`);
  return n;
}
async function link(from, to, expected) {
  const [a, b] = await Promise.all([card(from).locator('header').boundingBox(), card(to).locator('header').boundingBox()]);
  await page.mouse.move(a.x + 35, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + 35, b.y + b.height / 2, { steps: 12 });
  await page.mouse.up();
  await until(async () => JSON.stringify((await node(to)).inputs) === JSON.stringify(expected), `#${to} gets links ${expected}`);
}
async function download(button, name, expected) {
  const [event] = await Promise.all([page.waitForEvent('download'), button.click()]);
  const path = join(out, name);
  await event.saveAs(path);
  assert.equal(sha(path), expected);
  return path;
}
function verifyTake(cut, take, imageNames) {
  assert.deepEqual(cut.film.scenes.map(s => s.from.artifact), imageNames);
  assert.deepEqual(cut.film.scenes.map(s => s.caption), story);
  const s = cut.film.soundtrack;
  assert.equal(s.id, take.id);
  assert.equal(s.artifact, take.artifact);
  assert.equal(sha(file(cut.id, s.file)), sha(file(take.id, take.artifact)));
  assert.equal(s.reading?.wpm, take.narration.pace.wpm);
  assert.deepEqual(s.reading.voice, take.narration.voice);
  return file(cut.id, s.file);
}
function verifyExport(path, soundtrack, wrongSoundtrack) {
  const check = soundtrackFile => verifyFilm({ file: path, soundtrackFile, projectRoot: root });
  const yes = check(soundtrack), no = check(wrongSoundtrack);
  assert.equal(yes.ok, true, yes.problems.join('; '));
  assert.equal(yes.evidence.videoCodec, 'h264');
  assert.equal(yes.evidence.audioCodec, 'aac');
  assert.ok(yes.evidence.spokenWindows > 0);
  assert.equal(no.ok, false, 'the other take must not pass as this export’s narration');
  assert.match(no.problems.join('; '), /soundtrack is not the narration|playing something else|the end of the sentence is cut off/);
  return { codec: yes.evidence.audioCodec, seconds: yes.evidence.seconds, worstWindow: yes.evidence.correlation, spokenWindows: yes.evidence.spokenWindows, windows: yes.evidence.windows, wrongTrackProblems: no.problems, sha256: sha(path), soundtrackSha256: sha(soundtrack) };
}
try {
  await open();
  const authorPort = port;
  assert.deepEqual(await nodes(), {});
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#add-file').click()]);
  await chooser.setFiles(pictures);
  const images = await until(async () => {
    const all = Object.values(await nodes());
    const found = pictures.map(path => all.find(n => n.artifact === basename(path)));
    return found.every(Boolean) && found;
  }, 'two local pictures');
  const text = await add(80, 80, 'text', 'plain');
  const box = card(text).getByLabel('Prompt');
  await box.fill(story.join('\n'));
  await box.blur();
  await until(async () => (await node(text)).prompt === story.join('\n'), 'script stored');
  const words = await publish(text);
  const audio = await add(410, 80, 'audio', 'readaloud');
  await link(text, audio, [text]);
  await card(audio).getByLabel('Words per minute for the first take').fill('150');
  const original = await publish(audio);
  assert.equal(original.narration.voice.engine, 'espeak-ng');
  assert.equal(original.narration.pace.askedWpm, 150);
  const film = await add(760, 540, 'video', 'firstcut');
  const links = [audio, ...images.map(n => n.id)];
  for (const [i, id] of links.entries()) await link(id, film, links.slice(0, i + 1));
  const first = await publish(film);
  const imageNames = images.map(n => n.artifact);
  verifyTake(first, original, imageNames);
  const approvedHash = sha(file(film, first.artifact));
  await download(card(film).getByRole('button', { name: 'Download', exact: true }), 'approved.mp4', approvedHash);

  await browser.close();
  await stop();
  const author = workspace;
  const received = join(out, 'Received project');
  cpSync(author, received, { recursive: true, filter: p => p === author || /^(?:workspace\.yml$|\d+(?:\/|$))/.test(p.slice(author.length + 1)) });
  const receivedHashes = tree(received);
  workspace = join(out, 'Editor working copy');
  cpSync(received, workspace, { recursive: true });
  renameSync(author, join(out, 'Author closed project'));
  assert.ok(!existsSync(author));
  await open();
  await card(film).locator('header').getByText(/v1/).waitFor();
  await card(audio).getByLabel('Words per minute', { exact: true }).fill('105');
  const slower = await publish(audio, 'Read again');
  assert.equal(slower.narration.pace.askedWpm, 105);
  assert.ok(slower.narration.repace.onlyThePaceChanged);
  assert.deepEqual(slower.narration.phrases.map(p => p.text), original.narration.phrases.map(p => p.text));
  assert.equal(slower.narration.voice.engineVoice, original.narration.voice.engineVoice);
  assert.ok(slower.narration.pace.wpm < original.narration.pace.wpm - 30);
  assert.equal((await node(film)).artifact, first.artifact);
  assert.equal(sha(file(film, first.artifact)), approvedHash);
  await card(film).locator('.next-slot').getByText(/next Make uses.*narration\.wav \(v2\)/).waitFor();
  const recut = await publish(film);
  const slowSound = verifyTake(recut, slower, imageNames);
  const kept = recut.versions.find(v => v.artifact === first.artifact);
  assert.ok(kept);
  assert.deepEqual(kept.film, first.film);
  const fastSound = file(film, kept.film.soundtrack.file);
  assert.notEqual(sha(slowSound), sha(fastSound));
  assert.deepEqual(recut.inputs, links);
  assert.equal((await node(text)).artifact, words.artifact);
  for (const [i, image] of images.entries()) assert.equal(sha(file(image.id, image.artifact)), sha(pictures[i]));
  assert.ok(recut.film.scenes[1].start > first.film.scenes[1].start);

  const editorPort = port;
  await browser.close();
  await stop();
  await open();
  assert.equal((await node(film)).artifact, recut.artifact);
  await card(film).getByRole('button', { name: 'compare', exact: true }).click();
  const compare = page.getByRole('dialog');
  const left = compare.locator('[data-side="left"]'), right = compare.locator('[data-side="right"]');
  const paceLabel = take => `${Math.round(take.narration.pace.wpm)} words/min`;
  const rowByPace = take => compare.locator('.take-row').filter({ hasText: paceLabel(take) });
  await rowByPace(original).waitFor({ timeout: 5000 });
  await rowByPace(slower).waitFor({ timeout: 5000 });
  // Show old on both sides, then find the revised pace and switch the left pane back.
  await compare.getByLabel('Left take', { exact: true }).selectOption(String(kept.id));
  await left.getByText(paceLabel(original), { exact: false }).waitFor();
  await rowByPace(slower).getByRole('button', { name: /^Preview/ }).click();
  await left.getByText(paceLabel(slower), { exact: false }).waitFor();
  await right.getByText(paceLabel(original), { exact: false }).waitFor();
  for (const side of [left, right]) {
    await side.getByText(`espeak-ng (en-us) ${engine.version}`, { exact: false }).waitFor();
    await until(() => side.locator('video').evaluate(v => v.readyState >= 2), 'Compare video decodes');
    await side.locator('video').evaluate(async v => {
      const seeked = new Promise(resolve => v.addEventListener('seeked', resolve, { once: true }));
      v.currentTime = 0.65;
      await seeked;
    });
  }
  await page.screenshot({ path: join(out, 'compare.png') });
  const players = compare.locator('.pane video');
  await players.nth(0).evaluate(v => v.play());
  await players.nth(1).evaluate(v => v.play());
  await until(() => players.evaluateAll(([a, b]) => a.paused && !b.paused), 'only the selected take is playing');
  await players.nth(1).evaluate(v => v.pause());
  const recovered = await download(right.getByRole('button', { name: 'Download v1', exact: true }), 'recovered.mp4', approvedHash);
  const continued = await download(left.getByRole('button', { name: 'Download v2', exact: true }), 'continued.mp4', sha(file(film, recut.artifact)));
  assert.equal((await node(film)).artifact, recut.artifact);
  assert.deepEqual(tree(received), receivedHashes);
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
  assert.ok(!existsSync(called));
  const takes = [verifyExport(recovered, fastSound, slowSound), verifyExport(continued, slowSound, fastSound)];

  await stop();
  const offline = await browser.newPage();
  const http = [];
  offline.on('request', r => { if (/^https?:/.test(r.url())) http.push(r.url()); });
  await offline.route(/^https?:/, r => r.abort());
  for (const [i, path] of [recovered, continued].entries()) {
    await offline.goto(pathToFileURL(path).href);
    takes[i].playback = await offline.locator('video').evaluate(async v => {
      const end = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Offline playback timed out')), 20000);
        v.addEventListener('ended', () => { clearTimeout(timer); resolve(); }, { once: true });
      });
      v.muted = false; v.volume = 1;
      await Promise.all([v.play(), end]);
      return { at: v.currentTime, duration: v.duration, ended: v.ended, muted: v.muted, volume: v.volume };
    });
    assert.equal(takes[i].playback.at, takes[i].playback.duration);
    assert.equal(takes[i].playback.ended, true);
    assert.equal(takes[i].playback.muted, false);
    assert.ok(Math.abs(takes[i].playback.duration - takes[i].seconds) <= 0.05);
  }
  assert.deepEqual(http, []);
  writeFileSync(join(out, 'receipt.json'), JSON.stringify({ story, engine: { name: engine.name, voice: engine.voice, version: engine.version }, ports: [authorPort, editorPort, port], authorPathUnavailable: true, receivedFilesUnchanged: Object.keys(receivedHashes).length, approvedHash, external, http, takes: takes.map((measured, i) => ({ ...measured, pace: [original, slower][i].narration.pace, scenes: [first, recut][i].film.scenes.map(({ start, end, shown }) => ({ start, end, shown })) })), humanListening: 'not assessed' }, null, 2) + '\n');
} finally {
  try { await browser?.close(); } finally { await stop(); }
}
