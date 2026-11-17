import test from 'node:test';
import assert from 'node:assert/strict';
import { ChapterModel } from '../src/core/ChapterModel.ts';
import { UTILITY_LAMP } from '../src/data/rooms.ts';
import { validateSave } from '../src/systems/SaveStore.ts';

function ready() {
  const m = new ChapterModel();
  m.start();
  m.marks = new Set(['brother', 'chapterComplete', 'chapterTwoStarted', 'farewell', 'homeLead']);
  m.travel('utility', 880);
  return m;
}
function tick(m: ChapterModel, seconds: number) {
  for (let i = 0; i < seconds * 40; i++) m.update(0.025);
}
function operate(m: ChapterModel) {
  m.player.x = 900;
  m.interact();
  assert.equal(m.mode, 'approach-lamp');
  assert.equal(m.player.x, 900);
  m.player.x = UTILITY_LAMP.standX;
  tick(m, 0.05);
  assert.equal(m.mode, 'lamp');
  m.setLamp(
    UTILITY_LAMP.standX - (UTILITY_LAMP.target - UTILITY_LAMP.standX) / UTILITY_LAMP.projection,
  );
}
test('apartment and utility form a reversible route without requiring optional observations', () => {
  const m = ready();
  m.player.x = 100;
  m.interact();
  assert.equal(m.room, 'apartment');
  m.player.x = 100;
  m.interact();
  assert.equal(m.room, 'residential-lane');
  m.player.x = 1510;
  m.interact();
  assert.equal(m.room, 'apartment');
  m.player.x = 470;
  m.interact();
  assert.equal(m.room, 'utility');
  assert.equal(m.marks.has('oldRoute'), false);
});
test('failed upper route and domestic alcove record once without freezing exploration', () => {
  const m = ready();
  m.travel('apartment', 1100);
  let captions = 0;
  m.events.on((e) => {
    if (e.type === 'say') captions++;
  });
  tick(m, 0.1);
  assert.ok(m.marks.has('oldRoute'));
  assert.equal(m.sequence, null);
  assert.equal(m.shadow.state.mode, 'linger');
  tick(m, 3);
  assert.equal(captions, 1);
  m.player.x = 300;
  tick(m, 0.1);
  assert.ok(m.marks.has('apartmentAlcove'));
});
test('screen obstruction, power interruption, pause and sustained alignment gate the new latch', () => {
  const m = ready();
  operate(m);
  tick(m, 3);
  assert.equal(m.chapterTwo.lamp.alignment, 0);
  assert.equal(m.marks.has('utilityLatch'), false);
  m.leavePuzzle();
  m.player.x = 1230;
  m.interact();
  assert.ok(m.chapterTwo.screenOpen);
  operate(m);
  tick(m, 0.5);
  const before = m.chapterTwo.lamp.alignment;
  m.paused = true;
  tick(m, 3);
  assert.equal(m.chapterTwo.lamp.alignment, before);
  m.paused = false;
  m.toggleLamp();
  tick(m, 1);
  assert.equal(m.chapterTwo.lamp.alignment, 0);
  m.toggleLamp();
  tick(m, 1);
  assert.equal(m.marks.has('utilityLatch'), false);
  tick(m, 0.5);
  assert.ok(m.marks.has('utilityLatch'));
  assert.equal(m.mode, 'walk');
});
test('new puzzle remains reusable and independent of the original lamp after save and reload', () => {
  const m = ready();
  const original = m.lamp.x;
  m.chapterTwo.screenOpen = true;
  operate(m);
  tick(m, 2);
  operate(m);
  m.setLamp(800);
  m.toggleLamp();
  m.leavePuzzle();
  m.player.x = 1230;
  m.interact();
  const n = new ChapterModel();
  n.start(m.snapshot());
  assert.equal(n.chapterTwo.lamp.x, 800);
  assert.equal(n.chapterTwo.lamp.on, false);
  assert.equal(n.chapterTwo.screenOpen, false);
  assert.ok(n.marks.has('utilityLatch'));
  assert.equal(n.lamp.x, original);
  assert.equal(n.flags.gateOpen, false);
  n.player.x = 1630;
  assert.equal(n.interaction?.id, 'travel');
});
test('approach can be cancelled and reload cannot retain partial alignment or unlock the gallery', () => {
  const m = ready();
  m.interact();
  m.interact();
  assert.equal(m.mode, 'walk');
  assert.equal(m.walkTarget, null);
  m.chapterTwo.screenOpen = true;
  operate(m);
  tick(m, 0.5);
  const n = new ChapterModel();
  n.start(m.snapshot());
  assert.equal(n.chapterTwo.lamp.alignment, 0);
  assert.equal(n.marks.has('utilityLatch'), false);
});
test('untrusted utility fields clamp safely and new rooms require the farewell', () => {
  const m = ready(),
    save = m.snapshot();
  assert.ok(save.chapter);
  save.chapter.utility = { lampX: Infinity, lampOn: false, screenOpen: true };
  assert.equal(validateSave(save)?.chapter?.utility?.lampX, UTILITY_LAMP.initial);
  save.chapter.utility.lampX = -400;
  assert.equal(validateSave(save)?.chapter?.utility?.lampX, UTILITY_LAMP.min);
  save.chapter.marks = ['utilityLatch'];
  const cleaned = validateSave(save);
  assert.equal(cleaned?.chapter?.room, 'shelter-hall');
  assert.equal(cleaned?.chapter?.marks.includes('utilityLatch'), false);
  assert.equal(cleaned?.chapter?.utility, undefined);
});
