import test from 'node:test';
import assert from 'node:assert/strict';
import { ChapterModel } from '../src/core/ChapterModel.ts';
import { GALLERY } from '../src/data/rooms.ts';
import { validateSave } from '../src/systems/SaveStore.ts';
function ready() {
  const m = new ChapterModel();
  m.start();
  m.marks = new Set([
    'brother',
    'chapterComplete',
    'chapterTwoStarted',
    'farewell',
    'homeLead',
    'utilityLatch',
  ]);
  m.chapterTwo.lamp.x = 610;
  m.chapterTwo.lamp.on = false;
  m.chapterTwo.screenOpen = true;
  m.travel('gallery', GALLERY.entryX);
  return m;
}
function tick(m: ChapterModel, seconds: number) {
  for (let i = 0; i < seconds * 40; i++) m.update(0.025);
}
function escape(m: ChapterModel) {
  m.player.x = GALLERY.triggerX + 10;
  tick(m, 0.1);
  m.player.x = GALLERY.safeX + 30;
  m.player.grounded = true;
  tick(m, 1.4);
  assert.ok(m.marks.has('galleryEscaped'));
}
test('gallery warns, freezes for pause, kills explicitly and retries without re-solving utility', () => {
  const m = ready();
  let deaths = 0;
  m.events.on((e) => {
    if (e.type === 'death') {
      assert.equal(e.value, 'gallery');
      deaths++;
    }
  });
  m.player.x = 400;
  tick(m, 2.9);
  assert.equal(m.sequence, null);
  assert.equal(m.chapterTwo.galleryFront, GALLERY.startX);
  m.paused = true;
  const time = m.hazardTime;
  tick(m, 15);
  assert.equal(m.hazardTime, time);
  m.paused = false;
  tick(m, 4);
  assert.equal(m.sequence, 'death');
  const stopped = m.hazardTime;
  tick(m, 20);
  assert.equal(m.hazardTime, stopped);
  assert.equal(deaths, 1);
  assert.equal(m.retry(), true);
  assert.equal(m.player.x, GALLERY.entryX);
  assert.equal(m.hazardTime, -1);
  assert.ok(m.marks.has('utilityLatch'));
  assert.equal(m.chapterTwo.lamp.x, 610);
  assert.equal(m.chapterTwo.lamp.on, false);
});
test('an unfinished encounter snapshots the quiet entrance, including after title/Continue', () => {
  const m = ready();
  m.player.x = 900;
  tick(m, 4);
  const n = new ChapterModel();
  n.start(m.snapshot());
  assert.equal(n.room, 'gallery');
  assert.equal(n.player.x, GALLERY.entryX);
  assert.equal(n.hazardTime, -1);
  assert.equal(n.marks.has('galleryEscaped'), false);
  assert.ok(n.marks.has('utilityLatch'));
});
test('retreat remains available before debris reaches the entrance and cancels only the attempt', () => {
  const m = ready();
  m.player.x = 370;
  tick(m, 0.5);
  m.player.x = 100;
  m.interact();
  assert.equal(m.room, 'utility');
  assert.equal(m.hazardTime, -1);
  m.player.x = 1630;
  m.interact();
  assert.equal(m.room, 'gallery');
  assert.equal(m.hazardTime, -1);
  assert.equal(m.marks.has('galleryEscaped'), false);
  m.player.x = 370;
  tick(m, 3.3);
  m.player.x = 100;
  assert.equal(m.interaction, null);
  m.interact();
  tick(m, 0.025);
  assert.equal(m.sequence, 'death');
});
test('reaching safety in the air does not save success; settling and checkpoints need solid safe floor', () => {
  const m = ready();
  m.player.x = GALLERY.safeX + 20;
  m.player.grounded = false;
  m.player.y = 590;
  tick(m, 4);
  assert.equal(m.marks.has('galleryEscaped'), false);
  m.player.grounded = true;
  m.player.y = 700;
  tick(m, 0.5);
  m.paused = true;
  const front = m.chapterTwo.galleryFront;
  tick(m, 3);
  assert.equal(m.chapterTwo.galleryFront, front);
  m.paused = false;
  m.player.grounded = false;
  tick(m, 2);
  assert.equal(m.marks.has('galleryEscaped'), false);
  m.player.grounded = true;
  tick(m, 0.05);
  assert.ok(m.marks.has('galleryEscaped'));
  assert.equal(m.hazardTime, -1);
  assert.equal(m.chapterTwo.galleryFront, GALLERY.stopX);
});
test('the settling front still kills backtracking and never saves a covered position', () => {
  const m = ready();
  m.player.x = 400;
  tick(m, 4);
  m.player.x = GALLERY.safeX + 20;
  tick(m, 0.4);
  m.player.x = 1200;
  tick(m, 1);
  assert.equal(m.sequence, 'death');
  assert.equal(m.marks.has('galleryEscaped'), false);
  assert.equal(m.snapshot().x, GALLERY.entryX);
});
test('settled gallery is permanently safe and the braced catch creates a reversible courtyard shortcut', () => {
  const m = ready();
  escape(m);
  m.player.x = GALLERY.catchX;
  tick(m, 0.05);
  assert.ok(m.marks.has('bracedCatch'));
  assert.equal(m.marks.has('stairsLowered'), false);
  m.player.x = GALLERY.stairsX;
  m.interact();
  assert.ok(m.marks.has('stairsLowered'));
  const n = new ChapterModel();
  n.start(m.snapshot());
  assert.ok(n.marks.has('bracedCatch'));
  assert.ok(n.marks.has('stairsLowered'));
  n.interact();
  assert.equal(n.room, 'courtyard');
  n.interact();
  assert.equal(n.room, 'gallery');
  n.player.x = 400;
  tick(n, 20);
  assert.equal(n.hazardTime, -1);
  assert.equal(n.sequence, null);
  n.player.x = GALLERY.homeX;
  assert.equal(n.interaction?.id, 'home-look');
});
test('gallery saves validate prerequisites, duplicate marks and unsafe obstacle spawns', () => {
  const m = ready(),
    save = m.snapshot();
  assert.ok(save.chapter);
  save.x = 2000;
  save.chapter.marks.push('galleryEscaped', 'stairsLowered');
  let clean = validateSave(save);
  assert.equal(clean?.chapter?.marks.includes('stairsLowered'), false);
  save.chapter.marks = [
    'brother',
    'chapterComplete',
    'chapterTwoStarted',
    'farewell',
    'galleryEscaped',
    'galleryEscaped',
    'stairsLowered',
  ];
  clean = validateSave(save);
  assert.equal(clean?.chapter?.room, 'utility');
  assert.equal(clean?.chapter?.marks.includes('galleryEscaped'), false);
  save.chapter.marks = ['galleryEscaped', 'utilityLatch', 'stairsLowered'];
  assert.equal(validateSave(save)?.chapter?.room, 'shelter-hall');
  const done = ready();
  escape(done);
  const saved = done.snapshot();
  saved.x = 850;
  assert.equal(validateSave(saved)!.x, 781);
});
test('delayed reaction still leaves time for a forgiving run at ordinary movement speed', () => {
  const m = ready();
  m.player.x = GALLERY.triggerX + 15;
  tick(m, 2.5);
  for (let i = 0; i < 240; i++) {
    m.player.x += 245 * 0.025;
    m.update(0.025);
    if (m.sequence) break;
  }
  assert.equal(m.sequence, null);
  tick(m, 1.4);
  assert.ok(m.marks.has('galleryEscaped'));
});
