// Blank canvas → local drawings and handwritten script → three acts → Download.
// --probe-old records why the pre-change canvas cannot make this story.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { ladybugSvg } from './ladybug-art.mjs';
import { freePort, startServer, stopServer, waitReady } from './server.mjs';

const chrome = process.env.HYPERMAKER_CHROME || process.env.CHROME_BIN;
assert.ok(chrome && existsSync(chrome), 'set HYPERMAKER_CHROME to an existing Chromium executable');
const probeOld = process.argv.includes('--probe-old');
const fixOrder = process.argv.includes('--correct-order');
const shortWindow = process.argv.includes('--short');
assert.ok(!shortWindow || fixOrder, '--short requires --correct-order');
assert.ok(!(probeOld && fixOrder), 'choose one story mode');
const out = mkdtempSync(join(tmpdir(), 'hyper-three-acts-'));
const evidence = resolve(process.env.STORY_OUT || '.tmp/ladybug-story');
mkdirSync(evidence, { recursive: true });
const ws = join(out, 'workspace');
const agent = join(out, 'no-codex.mjs'), called = join(out, 'agent-called');
writeFileSync(agent, `import {writeFileSync} from 'node:fs'; writeFileSync(${JSON.stringify(called)}, 'unexpected'); process.exit(1);\n`);
const env = { CODEX_BIN: agent, HYPERMAKER_ESPEAK: join(out, 'no-engine'), HYPERMAKER_WORKDIR: ws, NODE_ENV: 'development', HYPERMAKER_RESET_WORKSPACE: '0', HYPERMAKER_CHROME: chrome };
const port = await freePort();
const base = `http://127.0.0.1:${port}`;
const app = startServer({ cwd: process.cwd(), port, env });
const errors = [], external = [];
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const captions = ['A ladybug sets out for the yellow flowers.', 'Rain sweeps the twig away.', 'A leaf carries it the rest of the way.'];
const pictures = ['01-setting-out.png', '02-washed-away.png', '03-other-side.png'];
let browser;
try {
  await waitReady(port);
  browser = await chromium.launch({ executablePath: chrome, headless: true });
  const artwork = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await artwork.route('**/*', route => route.abort());
  for (const [i, file] of pictures.entries()) {
    await artwork.setContent(`<style>body{margin:0;line-height:0}</style>${ladybugSvg(i + 1)}`);
    await artwork.locator('svg').screenshot({ path: join(evidence, file) });
  }
  await artwork.close();
  const viewport = fixOrder ? { width: 1280, height: shortWindow ? 577 : 800 } : { width: 1440, height: 960 };
  const page = await browser.newPage({ viewport, acceptDownloads: true });
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === base) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  page.on('pageerror', error => errors.push(String(error)));
  await page.goto(base);
  const nodes = async () => (await (await fetch(`${base}/api/workspace`)).json()).nodes;
  const node = async id => (await nodes())[id];
  const card = id => page.locator(`.card[data-id="${id}"]`);
  async function until(check, what, ms = 10000) {
    const deadline = performance.now() + ms;
    do {
      const result = await check();
      if (result) return result;
      await page.waitForTimeout(120);
    } while (performance.now() < deadline);
    assert.fail(`timed out: ${what}`);
  }
  async function add(x, y, type, method) {
    const old = new Set(Object.keys(await nodes()));
    if (fixOrder) await page.locator('#add-card').click();
    else await page.mouse.dblclick(x, y);
    const id = Number(await until(async () => Object.keys(await nodes()).find(id => !old.has(id)), 'new card'));
    if (type !== 'text') await card(id).getByLabel('Output type').selectOption(type);
    await until(async () => (await node(id)).method === method, `#${id} defaults to ${method}`);
    return id;
  }
  async function onScreen(control) {
    if (fixOrder) {
      const bounds = await page.locator('#viewport').boundingBox();
      const box = await control.boundingBox();
      assert.ok(box && box.y >= bounds.y && box.y + box.height <= bounds.y + bounds.height && box.x >= bounds.x && box.x + box.width <= bounds.x + bounds.width, `${await control.textContent()} is clipped: ${JSON.stringify(box)}`);
      const hittable = await control.evaluate(e => {
        const rect = e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
      });
      assert.ok(hittable, `${await control.textContent()} is covered`);
    }
    return control;
  }
  async function make(id) {
    const before = (await node(id)).artifact;
    const button = card(id).getByRole('button', { name: 'Make', exact: true });
    await (await onScreen(button)).click();
    return until(async () => {
      const n = await node(id);
      return n.status !== 'running' && (n.error || (n.artifact && n.artifact !== before)) && n;
    }, `#${id} finishes`, 180000);
  }
  async function link(id, film, order) {
    const [from, to] = await Promise.all([id, film].map(n => card(n).locator('header').boundingBox()));
    await page.mouse.move(from.x + 35, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + 35, to.y + to.height / 2, { steps: 12 });
    await page.mouse.up();
    await until(async () => JSON.stringify((await node(film)).inputs) === JSON.stringify(order), `links ${order}`);
  }
  assert.deepEqual(Object.keys(await nodes()), [], 'ordinary entry starts empty');
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#add-file').click()]);
  await chooser.setFiles(pictures.map(name => join(evidence, name)));
  const picNodes = [];
  for (const name of pictures) {
    const n = await until(async () => Object.values(await nodes()).find(n => n.artifact === name), `import ${name}`);
    await card(n.id).getByRole('img').waitFor();
    assert.equal(sha(join(ws, String(n.id), name)), sha(join(evidence, name)));
    picNodes.push(n.id);
  }
  const text = await add(65, 110, 'text', 'plain');
  const film = await add(390, 110, 'video', 'firstcut');
  async function writeScript(lines) {
    const box = card(text).getByLabel('Prompt');
    const script = lines.join('\n');
    await box.fill(script);
    await box.blur();
    await until(async () => (await node(text)).prompt === script, 'the script is saved');
    assert.equal((await make(text)).error, null);
  }
  await writeScript(captions);
  const order = [text, ...picNodes];
  const linked = fixOrder ? [text, picNodes[0], picNodes[2], picNodes[1]] : order;
  for (const [i, id] of linked.entries()) await link(id, film, linked.slice(0, i + 1));
  if (fixOrder) {
    const boxes = await Promise.all([text, film, ...picNodes].map(id => card(id).boundingBox()));
    for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) {
      assert.ok(a.x >= b.x + b.width || b.x >= a.x + a.width || a.y >= b.y + b.height || b.y >= a.y + a.height, 'new toolbar cards must not cover material');
    }
    const panel = card(film).getByRole('region', { name: 'Next cut picture order' });
    const listed = () => panel.locator('.picture-name').allTextContents();
    const names = files => files.map(name => `${name} #${picNodes[pictures.indexOf(name)]}`);
    await panel.waitFor();
    assert.equal((await node(film)).artifact, null, 'no preview render was needed to see the order');
    assert.deepEqual(await listed(), names([pictures[0], pictures[2], pictures[1]]));
    await page.screenshot({ path: join(evidence, 'wrong-order.png') });
    const move = panel.getByRole('button', { name: `Move ${pictures[1]} earlier`, exact: true });
    await (await onScreen(move)).click();
    const showsRight = async () => JSON.stringify(await listed()) === JSON.stringify(names(pictures));
    await until(showsRight, 'the canvas shows corrected order');
    await page.screenshot({ path: join(evidence, 'corrected-order.png') });
    await onScreen(card(film).getByRole('button', { name: 'Make', exact: true }));
    await onScreen(panel);
    await page.reload();
    await until(showsRight, 'the canvas restores corrected order');
    assert.deepEqual((await node(film)).inputs, order);
    assert.equal((await node(film)).artifact, null);
  }
  if (!probeOld) await card(film).getByText('Captions only (no audio): 3 acts', { exact: false }).waitFor({ timeout: 10000 });
  const first = await make(film);
  if (probeOld) {
    assert.equal(first.artifact, null);
    assert.match(first.error, /exactly two pictures/);
    await page.screenshot({ path: join(evidence, 'blocked.png') });
    writeFileSync(join(evidence, 'blocked.txt'), first.error + '\n');
    console.log(first.error);
  } else {
    async function downloadCut(n, lines, name) {
      assert.equal(n.error, null);
      assert.equal(n.film.soundtrack, null);
      assert.equal(n.film.audioCodec, null);
      assert.equal(n.film.videoCodec, 'h264');
      assert.deepEqual(n.film.scenes.map(s => s.from.artifact), pictures);
      assert.deepEqual(n.film.scenes.map(s => s.caption), lines);
      assert.deepEqual(n.film.captions.cues.map(cue => cue.scene), [0, 1, 2]);
      assert.ok(n.film.captions.cues.every(cue => cue.seconds >= 3 && cue.charactersPerSecond <= 16));
      assert.equal(n.film.scenes[0].start, 0);
      for (const [i, scene] of n.film.scenes.entries()) {
        assert.ok(scene.shown >= .6, `act ${i + 1}: ${scene.shown}`);
        assert.equal(scene.end, n.film.scenes[i + 1]?.start ?? n.film.seconds);
      }
      const button = card(film).getByRole('button', { name: 'Download', exact: true });
      await button.waitFor();
      await until(() => button.isEnabled(), 'published MP4 can be downloaded');
      const [download] = await Promise.all([page.waitForEvent('download'), (await onScreen(button)).click()]);
      const file = join(evidence, name);
      await download.saveAs(file);
      assert.equal(sha(file), sha(join(ws, String(n.id), n.artifact)));
      return file;
    }
    const firstFile = await downloadCut(first, captions, 'first.mp4');
    let n = first;
    let file = firstFile;
    if (!fixOrder && !process.argv.includes('--first-only')) {
      // The blind viewer needed one missing action. Tell it in act III, without adding a scene.
      const lines = [...captions.slice(0, 2), 'It steps off the rock and rides a leaf to shore.'];
      await writeScript(lines);
      n = await make(film);
      file = await downloadCut(n, lines, 'short.mp4');
      assert.deepEqual(n.inputs, order);
      const kept = n.versions.find(v => v.artifact === first.artifact);
      assert.ok(kept, 'the first cut is still kept');
      assert.equal(sha(join(ws, String(n.id), kept.file)), sha(firstFile));
      assert.notEqual(sha(file), sha(firstFile));
      const timing = cut => cut.film.scenes.map(({ from, start, end }) => ({ from, start, end }));
      assert.deepEqual(timing(n), timing(first));
      assert.deepEqual(n.film.scenes.slice(0, 2), first.film.scenes.slice(0, 2));
    }
    await page.screenshot({ path: join(evidence, 'canvas.png') });
    await browser.close();
    const exited = once(app, 'exit', { signal: AbortSignal.timeout(5000) });
    assert.ok(app.kill('SIGTERM'));
    await exited;
    await assert.rejects(fetch(base), error => error.cause?.code === 'ECONNREFUSED');
    browser = await chromium.launch({ executablePath: chrome, headless: true });
    const player = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await player.route(/^https?:/, route => { external.push(route.request().url()); return route.abort(); });
    await player.goto(pathToFileURL(file).href);
    const video = player.locator('video');
    const play = await video.evaluate(async v => {
      await v.play();
      if (!v.ended) await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('offline film did not reach its end')), 30000);
        v.addEventListener('ended', () => { clearTimeout(timer); resolve(); }, { once: true });
        v.addEventListener('error', () => { clearTimeout(timer); reject(new Error('offline film playback failed')); }, { once: true });
      });
      return { duration: v.duration, ended: v.ended, width: v.videoWidth, height: v.videoHeight };
    }, undefined, { timeout: 40000 });
    assert.ok(Math.abs(play.duration - n.film.seconds) <= .04, JSON.stringify(play));
    assert.deepEqual({ ended: play.ended, width: play.width, height: play.height }, { ended: true, width: 1280, height: 720 });
    writeFileSync(join(evidence, 'receipt.json'), JSON.stringify({ workspace: ws, viewport, file, sha256: sha(file), first: { file: firstFile, sha256: sha(firstFile), film: first.film }, play, film: n.film }, null, 2) + '\n');
    console.log(`${file} ${sha(file)} ${play.duration}s (offline, ended)`);
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.equal(existsSync(called), false);
} finally {
  await browser?.close();
  stopServer(app);
}
