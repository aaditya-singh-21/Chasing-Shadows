import test from 'node:test';
import assert from 'node:assert/strict';
import { trolleyPosition } from '../src/systems/TrolleyRun.ts';
import { TROLLEY } from '../src/data/rooms.ts';
import { ChapterModel } from '../src/core/ChapterModel.ts';

function tick(m: ChapterModel, seconds: number) {
  for (let i = 0; i < seconds * 40; i++) m.update(0.025);
}
function encounter() {
  const m = new ChapterModel();
  m.start();
  m.travel('service-passage', 300);
  m.player.x = 500;
  tick(m, 3);
  return m;
}

test('trolley holds its warning, accelerates smoothly, and stops without overshooting', () => {
  assert.equal(trolleyPosition(-1), TROLLEY.startX);
  assert.equal(trolleyPosition(TROLLEY.warningSeconds), TROLLEY.startX);
  assert.ok(trolleyPosition(TROLLEY.warningSeconds + 0.5) - TROLLEY.startX < TROLLEY.speed * 0.5);
  let previous: number = TROLLEY.startX;
  for (let time = 0; time < 60; time += 0.01) {
    const x = trolleyPosition(time);
    assert.ok(x >= previous - 1e-8);
    assert.ok(x - previous <= TROLLEY.speed * 0.01 + 1e-8);
    assert.ok(x <= TROLLEY.stopX);
    previous = x;
  }
  assert.equal(trolleyPosition(60), TROLLEY.stopX);
});

test('reaching safety does not teleport the trolley and pause freezes its continuing run', () => {
  const m = encounter();
  const before = m.trolleyX;
  m.player.x = TROLLEY.safeX + 10;
  m.update(0.025);
  assert.ok(m.marks.has('trolley'));
  assert.ok(m.trolleyX >= before && m.trolleyX - before < 10);
  assert.ok(m.trolleyX < TROLLEY.stopX);
  const x = m.trolleyX;
  m.paused = true;
  tick(m, 30);
  assert.equal(m.trolleyX, x);
  m.paused = false;
  tick(m, 30);
  assert.equal(m.trolleyX, TROLLEY.stopX);
  assert.equal(m.hazardTime, -1);
});

test('moving trolley remains lethal when backtracking after escape, with a safe exit retry', () => {
  const m = encounter();
  m.player.x = TROLLEY.safeX + 10;
  m.update(0.025);
  m.player.x = m.trolleyX;
  m.update(0.025);
  assert.equal(m.sequence, 'death');
  assert.equal(m.snapshot().x, TROLLEY.safeX + 10);
  assert.ok(m.retry());
  assert.equal(m.player.x, TROLLEY.safeX + 10);
  assert.equal(m.trolleyX, TROLLEY.stopX);
  m.update(0.025);
  assert.equal(m.sequence, null);
});

test('buffer stopping emits one impact sound and completed reload resumes a stable aftermath', () => {
  const m = encounter();
  m.player.x = TROLLEY.safeX + 10;
  m.update(0.025);
  let impacts = 0;
  m.events.on((event) => {
    if (event.type === 'sound' && event.value === 'gate') impacts++;
  });
  tick(m, 60);
  assert.equal(impacts, 1);
  const n = new ChapterModel();
  n.start(m.snapshot());
  assert.equal(n.trolleyX, TROLLEY.stopX);
  tick(n, 15);
  assert.equal(n.hazardTime, -1);
  assert.equal(n.sequence, null);
});

test('trolley collision respects the authored upper silhouette', () => {
  const m = encounter();
  m.player.x = m.trolleyX;
  m.player.y = TROLLEY.topY - 1;
  m.update(0.025);
  assert.equal(m.sequence, null);
  m.player.y = 700;
  m.update(0.025);
  assert.equal(m.sequence, 'death');
});
