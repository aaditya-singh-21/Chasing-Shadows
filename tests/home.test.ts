import test from 'node:test';
import assert from 'node:assert/strict';
import { ChapterModel } from '../src/core/ChapterModel.ts';
import {
  HOME,
  UPSTAIRS,
  CANAL_TURN_X,
  HOME_NOTES,
  GRACE_MEMORY_BEATS,
  GRACE_MEMORY_SECONDS,
} from '../src/data/home.ts';
import { validateSave } from '../src/systems/SaveStore.ts';
function ready() {
  const m = new ChapterModel();
  m.start();
  m.marks = new Set([
    'brother',
    'chapterComplete',
    'chapterTwoStarted',
    'farewell',
    'utilityLatch',
    'galleryEscaped',
    'bracedCatch',
  ]);
  m.travel('gallery', 2490);
  m.interact();
  m.update(0.025);
  return m;
}
function tick(m: ChapterModel, seconds: number) {
  for (let i = 0; i < seconds * 40; i++) m.update(0.025);
}
function memory(m: ChapterModel) {
  m.player.x = HOME.tableX;
  m.interact();
  assert.equal(m.sequence, 'grace-memory');
}
test('rear home entry and return are deliberate and retain the safe gallery aftermath', () => {
  const m = ready();
  assert.equal(m.room, 'home');
  assert.ok(m.marks.has('homeEntered'));
  m.player.x = HOME.rearX;
  m.interact();
  assert.equal(m.room, 'gallery');
  assert.ok(m.marks.has('galleryEscaped'));
  m.player.x = 2490;
  m.interact();
  assert.equal(m.room, 'home');
});
test('the front shortcut requires inside release and connects the original Mercer facade', () => {
  const m = ready();
  m.travel('street', 4320);
  assert.notEqual(m.interaction?.label, 'Enter No. 14');
  m.travel('home', HOME.frontX);
  m.interact();
  assert.ok(m.marks.has('frontOpen'));
  assert.equal(m.room, 'home');
  tick(m, 0.5);
  assert.equal(m.shadow.state.mode, 'knock');
  m.paused = true;
  const timer = m.shadow.state.timer;
  tick(m, 5);
  assert.equal(m.shadow.state.timer, timer);
  m.paused = false;
  tick(m, 2);
  assert.equal(m.shadow.state.mode, 'follow');
  m.interact();
  assert.equal(m.room, 'street');
  assert.equal(m.player.x, 4320);
  m.interact();
  assert.equal(m.room, 'home');
  assert.equal(m.player.x, 220);
});
test('household observations persist once, without starting a threat or gating the memory', () => {
  const m = ready();
  m.player.x = HOME.placesX;
  tick(m, 0.1);
  assert.ok(m.marks.has('homePlaces'));
  for (const [x, id] of [
    [HOME.heightX, 'homeHeight'],
    [HOME.chairX, 'homeChair'],
  ] as const) {
    m.player.x = x;
    m.interact();
    m.interact();
    assert.equal([...m.marks].filter((v) => v === id).length, 1);
  }
  assert.equal(m.hazardTime, -1);
  assert.equal(m.danger, false);
  assert.equal(m.sequence, null);
  const n = ready();
  memory(n);
  assert.equal(n.marks.has('homePlaces'), false);
});
test('Grace memory clock and dialogue pause together; unfinished reload offers the safe interaction again', () => {
  const m = ready();
  memory(m);
  tick(m, 6);
  m.paused = true;
  const time = m.time,
    phase = m.sequenceTime;
  tick(m, 20);
  assert.equal(m.time, time);
  assert.equal(m.sequenceTime, phase);
  const n = new ChapterModel();
  n.start(m.snapshot());
  assert.equal(n.room, 'home');
  assert.equal(n.sequence, null);
  assert.equal(n.marks.has('graceMemory'), false);
  assert.equal(n.interaction?.id, 'grace-memory');
});
test('the completed memory names Grace even without the optional photo and retains its transcript', () => {
  const m = ready();
  m.flags.finished = false;
  m.marks.delete('photoExamined');
  const captions: string[] = [];
  m.events.on((e) => {
    if (e.type === 'say') captions.push(e.value.text);
  });
  memory(m);
  tick(m, GRACE_MEMORY_SECONDS + 0.1);
  assert.equal(m.sequence, null);
  assert.ok(m.marks.has('graceMemory'));
  for (const beat of GRACE_MEMORY_BEATS) assert.ok(captions.includes(beat.text));
  assert.ok(HOME_NOTES.graceMemory!.includes('It still wobbles.'));
  assert.ok(HOME_NOTES.graceMemory!.includes('I like the water.'));
  assert.equal(m.marks.has('chapterTwoComplete'), false);
  assert.equal(m.flags.finished, false);
});
test('completed memories can replay without losing discoveries or duplicating progress on reload', () => {
  const m = ready();
  m.player.x = HOME.frontX;
  m.interact();
  memory(m);
  tick(m, 25);
  const n = new ChapterModel();
  n.start(m.snapshot());
  assert.ok(n.marks.has('frontOpen'));
  assert.ok(n.marks.has('graceMemory'));
  memory(n);
  tick(n, 3);
  const saved = n.snapshot();
  assert.ok(saved.chapter?.marks.includes('graceMemory'));
  tick(n, 25);
  assert.equal([...n.marks].filter((v) => v === 'graceMemory').length, 1);
  n.start();
  assert.equal(n.marks.has('graceMemory'), false);
  assert.equal(n.marks.has('frontOpen'), false);
});
test('home save prerequisites reject invented shortcut and memory milestones', () => {
  const m = ready(),
    saved = m.snapshot();
  assert.ok(saved.chapter);
  saved.chapter.marks = [
    'brother',
    'chapterComplete',
    'chapterTwoStarted',
    'farewell',
    'utilityLatch',
    'graceMemory',
    'frontOpen',
  ];
  const cleaned = validateSave(saved);
  assert.equal(cleaned?.chapter?.room, 'gallery');
  assert.equal(cleaned?.chapter?.marks.includes('frontOpen'), false);
  assert.equal(cleaned?.chapter?.marks.includes('graceMemory'), false);
  saved.chapter.marks = ['homeEntered', 'graceMemory', 'frontOpen'];
  assert.equal(validateSave(saved)?.chapter?.room, 'shelter-hall');
});
test('the upper room is reversible before memory and its curtain persists independently', () => {
  const m = ready();
  m.player.x = HOME.upperX;
  m.interact();
  assert.equal(m.room, 'upstairs');
  m.player.x = UPSTAIRS.invitation;
  m.interact();
  m.chapterTwo.home.openEnvelope();
  assert.ok(!m.marks.has('engaged'));
  m.player.x = UPSTAIRS.note;
  m.interact();
  assert.ok(!m.chapterTwo.home.traceRoute());
  m.player.x = UPSTAIRS.window;
  m.interact();
  const n = new ChapterModel();
  n.start(validateSave(m.snapshot()));
  assert.ok(n.marks.has('curtainOpen'));
  n.interact();
  assert.ok(!n.marks.has('curtainOpen'));
  n.player.x = UPSTAIRS.stairs;
  n.interact();
  assert.equal(n.room, 'home');
});
test('ordered evidence triggers the ending once on arrival at the canal rail, with completed exploration after reload', () => {
  const m = ready();
  let endings = 0;
  m.events.on((e) => {
    if (e.type === 'canal-ending') endings++;
  });
  m.travel('residential-lane', CANAL_TURN_X);
  m.interact();
  m.update(0.025);
  assert.equal(endings, 0);
  m.travel('home', HOME.tableX);
  memory(m);
  tick(m, 25);
  m.player.x = HOME.upperX;
  m.interact();
  m.player.x = UPSTAIRS.note;
  m.interact();
  assert.ok(!m.chapterTwo.home.traceRoute());
  m.player.x = UPSTAIRS.invitation;
  m.interact();
  assert.ok(!m.marks.has('engaged'));
  m.chapterTwo.home.openEnvelope();
  assert.ok(m.marks.has('engaged'));
  m.player.x = UPSTAIRS.note;
  m.interact();
  assert.ok(!m.marks.has('departure'));
  m.marks.delete('bracedCatch');
  assert.ok(!m.chapterTwo.home.traceRoute());
  m.marks.add('bracedCatch');
  assert.ok(m.chapterTwo.home.traceRoute());
  m.travel('residential-lane', CANAL_TURN_X);
  m.player.grounded = false;
  m.update(0.025);
  assert.equal(endings, 0);
  m.player.grounded = true;
  m.update(0.025);
  m.update(0.025);
  assert.equal(endings, 1);
  const n = new ChapterModel();
  n.start(validateSave(m.snapshot()));
  assert.ok(n.marks.has('chapterTwoComplete'));
  assert.equal(n.room, 'residential-lane');
  assert.match(n.objective, /complete/i);
  n.start();
  assert.ok(!n.marks.has('chapterTwoComplete'));
});
test('campaign validation discards later discoveries if an earlier link is missing', () => {
  const m = ready();
  m.travel('upstairs', UPSTAIRS.note);
  for (const id of ['engaged', 'departure', 'chapterTwoComplete']) m.marks.add(id);
  const saved = validateSave(m.snapshot());
  assert.ok(saved?.chapter);
  for (const id of ['engaged', 'departure', 'chapterTwoComplete'])
    assert.ok(!saved.chapter.marks.includes(id));
});
