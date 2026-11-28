import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { freePort, startServer, stopServer, waitReady } from './server.mjs';

test('moving a picture swaps adjacent image slots only, and rejects stale or narrated moves', async () => {
  const ws = mkdtempSync(join(tmpdir(), 'hypermaker-picture-order-'));
  const port = await freePort();
  const app = startServer({ port, env: { HYPERMAKER_WORKDIR: ws, CODEX_BIN: '/bin/false' } });
  const origin = `http://127.0.0.1:${port}`;
  const post = (route, data) => fetch(`${origin}/api/${route}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data),
  });
  const nodes = async () => (await (await fetch(`${origin}/api/workspace`)).json()).nodes;
  const add = async type => {
    const response = await post('node', { type });
    assert.equal(response.status, 200);
    return Math.max(...Object.keys((await response.json()).nodes).map(Number));
  };
  const link = async (source, target) => assert.equal((await post('link', { source, target })).status, 200);
  try {
    await waitReady(port);
    const station = await add('image'), garden = await add('image'), bridge = await add('image');
    const script = await add('text'), target = await add('video');
    const original = [station, garden, script, bridge];
    for (const source of original) await link(source, target);
    const before = (await nodes())[target];
    const corrected = [station, bridge, script, garden];
    const move = (picture, neighbor, direction) => post('picture-order', { target, picture, neighbor, direction });
    assert.equal((await move(bridge, station, 'earlier')).status, 409, 'a nonadjacent pair is not swapped');
    assert.equal((await move(script, bridge, 'later')).status, 409, 'text cannot be moved');
    assert.deepEqual((await nodes())[target], before);
    const result = await move(bridge, garden, 'earlier');
    assert.equal(result.status, 200);
    assert.deepEqual((await result.json()).nodes[target], { ...before, inputs: corrected });
    assert.equal((await move(bridge, garden, 'earlier')).status, 409, 'a repeated or stale click must not undo a correction');
    assert.deepEqual((await nodes())[target].inputs, corrected);
    assert.equal((await move(bridge, garden, 'later')).status, 200, 'the opposite control moves it back');
    assert.deepEqual((await nodes())[target].inputs, original);
    const audio = await add('audio');
    await link(audio, target);
    const narrated = await move(bridge, garden, 'earlier');
    assert.equal(narrated.status, 400);
    assert.deepEqual((await nodes())[target].inputs, [...original, audio]);
  } finally {
    stopServer(app);
  }
});
