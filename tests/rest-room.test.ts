import test from 'node:test';
import assert from 'node:assert/strict';
import { ChapterModel } from '../src/core/ChapterModel.ts';
import { FLOOD, floorAt } from '../src/data/rooms.ts';
import { validateSave } from '../src/systems/SaveStore.ts';

function afterFarewell() {
  const m = new ChapterModel();
  m.start();
  m.marks = new Set([
    'identity',
    'brother',
    'flood',
    'chapterComplete',
    'chapterTwoStarted',
    'farewell',
    'homeLead',
  ]);
  m.travel('shelter-rest', 100);
  return m;
}

test('stairs are available before the body reveal and older upper-room states return safely', () => {
  const m = new ChapterModel();
  m.start();
  m.marks.add('brother');
  m.travel('shelter-rest', 100);
  m.interact();
  assert.equal(m.room, 'shelter-lower');
  assert.ok(m.marks.has('flood'));
  assert.equal(m.marks.has('chapterComplete'), false);
  const n = new ChapterModel();
  n.start(m.snapshot());
  assert.equal(n.player.x, FLOOD.landingX);
  n.update(0.025);
  assert.equal(n.sequence, null);
  assert.equal(n.hazardTime, -1);
});

test('Daniel’s room returns to a dry stair landing, with a deliberate route back', () => {
  const m = afterFarewell();
  assert.equal(m.interaction?.label, 'Return to stair landing');
  m.interact();
  assert.equal(m.room, 'shelter-lower');
  assert.equal(m.player.x, FLOOD.landingX);
  assert.ok(m.player.y < m.waterY);
  m.update(0.025);
  assert.equal(m.sequence, null);
  assert.equal(m.hazardTime, -1);
  m.player.x = 1720;
  m.interact();
  assert.equal(m.room, 'shelter-rest');
  assert.ok(m.marks.has('farewell'));
});

test('settled water kills on contact and explicit retry preserves discoveries at the upper landing', () => {
  const m = afterFarewell();
  m.interact();
  const marks = [...m.marks];
  const deaths: string[] = [];
  m.events.on((event) => {
    if (event.type === 'death') deaths.push(event.value);
  });
  m.player.x = 1380;
  m.player.y = FLOOD.settledY - 1;
  m.player.grounded = false;
  m.update(0.025);
  assert.equal(m.sequence, null);
  m.player.y = FLOOD.settledY;
  m.update(0.025);
  assert.equal(m.sequence, 'death');
  for (let i = 0; i < 400; i++) m.update(0.05);
  assert.deepEqual(deaths, ['flood']);
  assert.equal(m.snapshot().x, FLOOD.landingX);
  assert.equal(m.sequence, 'death');
  assert.ok(m.retry());
  assert.equal(m.player.x, FLOOD.landingX);
  assert.equal(m.player.y, floorAt('shelter-lower', FLOOD.landingX));
  assert.deepEqual([...m.marks], marks);
  m.update(0.025);
  assert.equal(m.sequence, null);
  assert.equal(m.hazardTime, -1);
});

test('pause freezes settled-water contact handling until gameplay resumes', () => {
  const m = afterFarewell();
  m.interact();
  m.paused = true;
  m.player.y = FLOOD.settledY + 20;
  m.update(0.05);
  assert.equal(m.sequence, null);
  m.paused = false;
  m.update(0.025);
  assert.equal(m.sequence, 'death');
});

test('unsafe completed-flood saves normalize to the upper landing and safe saves retain their position', () => {
  const m = afterFarewell();
  m.interact();
  const raw = m.snapshot();
  raw.x = 700;
  const save = validateSave({ version: 3, checkpoint: raw });
  assert.equal(save?.x, FLOOD.landingX);
  assert.equal(save?.chapter?.y, 880);
  assert.ok(save?.chapter?.marks.includes('farewell'));
  raw.x = 1500;
  assert.equal(validateSave(raw)?.x, 1500);
});

test('jumping over submerged stairs cannot save a midair or underwater retry point', () => {
  const m = afterFarewell();
  m.interact();
  m.player.x = 1330;
  m.player.y = 790;
  m.player.grounded = false;
  assert.equal(m.snapshot().x, FLOOD.landingX);
  const n = new ChapterModel();
  n.start(m.snapshot());
  assert.equal(n.player.x, FLOOD.landingX);
  assert.ok(n.player.y < n.waterY);
});

test('a submerged lower exit cannot bypass water death through an interaction', () => {
  const m = afterFarewell();
  m.interact();
  m.player.x = 100;
  m.player.y = 1300;
  m.player.grounded = true;
  assert.equal(m.interaction, null);
  m.interact();
  assert.equal(m.room, 'shelter-lower');
  m.update(0.025);
  assert.equal(m.sequence, 'death');
});
