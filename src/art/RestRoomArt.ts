import type Phaser from 'phaser';
import { Painter } from './Painter.ts';
import { createStaticTexture } from './StaticTexture.ts';
import { ROOMS } from '../data/rooms.ts';

/** Quiet shelter illustration, cached in bounded chunks with no per-frame paint work. */
export function createRestRoomArt(scene: Phaser.Scene): void {
  const room = ROOMS['shelter-rest'];
  for (let start = 0; start < room.width; start += 1024) {
    const key = `shelter-rest-${start}`;
    createStaticTexture(scene, key, Math.min(1024, room.width - start), 900, (context) => {
      context.translate(-start, 0);
      paintRestRoom(new Painter(context), room.width, room.floor);
    });
    scene.add.image(start, 0, key).setOrigin(0).setDepth(8);
  }
}

function paintRestRoom(a: Painter, width: number, floor: number): void {
  const c = a.ctx;
  const wall = c.createLinearGradient(0, 80, 0, floor);
  wall.addColorStop(0, '#20383c');
  wall.addColorStop(0.65, '#4d5b50');
  wall.addColorStop(1, '#2c4540');
  a.rect(0, 0, width, 900, '#112b31');
  a.rect(0, 85, width, floor - 85, wall);
  a.rect(0, 100, width, 13, '#6a7763');
  a.rect(0, 115, width, 5, '#152f33');
  a.rect(0, floor - 157, width, 157, '#344d44');
  a.line(0, floor - 156, width, floor - 156, '#90967a', 3);
  for (let y = floor - 137; y < floor; y += 34)
    for (let x = 0; x < width; x += 67) {
      a.rect(x + 2, y, 62, 29, '#4c62501b', '#97a17d20');
    }
  // Uneven plaster patches and damp trails break the flat wall without visual noise.
  for (let i = 0; i < 44; i++) {
    const x = random(i) * width,
      y = 145 + random(i + 12) * 360;
    a.path(
      [
        [x, y],
        [x + 29, y - 5],
        [x + 50, y + 19],
        [x + 18, y + 35],
        [x - 8, y + 24],
      ],
      i % 3 ? '#102d3211' : '#a0a38419',
    );
  }
  for (const x of [290, 709, 1230]) {
    a.line(x, 114, x, 138, '#142f35', 3);
    a.line(x, 138, x + 12, 154, '#142f35', 3);
  }
  // High windows show a cold, unreachable slice of the city, not a new doorway.
  for (const x of [391, 838]) {
    a.rect(x - 13, 182, 219, 186, '#71816b');
    a.rect(x - 7, 188, 207, 174, '#142e34');
    const glass = c.createLinearGradient(0, 195, 0, 355);
    glass.addColorStop(0, '#2b4850');
    glass.addColorStop(1, '#61766a');
    a.rect(x, 195, 193, 157, glass);
    for (let i = 0; i < 5; i++) {
      const bx = x + i * 39,
        top = 252 + random(i + x) * 40;
      a.rect(bx, top, 32, 352 - top, '#314b4a');
      a.path(
        [
          [bx - 4, top],
          [bx + 15, top - 18],
          [bx + 35, top],
        ],
        '#263f44',
      );
    }
    for (const dx of [63, 128]) a.line(x + dx, 195, x + dx, 355, '#6d7e69', 4);
    a.line(x, 275, x + 193, 275, '#6d7e69', 4);
    a.rect(x - 18, 360, 230, 9, '#a0a58b');
    a.rect(x - 10, 369, 214, 9, '#1a3538');
    for (let i = 0; i < 8; i++)
      a.line(x + 9 + i * 25, 201, x + 6 + i * 25, 236 + random(i) * 89, '#c3c9a924');
  }
  // A half-drawn curtain, with a soft scalloped hem and shaded hanging folds.
  a.line(815, 169, 1068, 169, '#263e3b', 5);
  a.path(
    [
      [1013, 175],
      [1056, 175],
      [1060, 406],
      [1043, 399],
      [1027, 410],
      [1011, 400],
    ],
    '#707b66',
    '#a2a58844',
  );
  for (const x of [1020, 1034, 1049]) a.line(x, 180, x + 1, 399, '#203c3d44', 3);
  // The stair door stays readable, including its real interaction location at x=100.
  a.rect(38, 468, 125, 232, '#6e7a63');
  a.rect(48, 480, 105, 220, '#142e34');
  a.rect(59, 490, 83, 210, '#2a4140');
  a.rect(70, 510, 61, 74, '#142e34', '#74816c');
  a.line(75, 546, 126, 546, '#526b5b', 3);
  a.rect(127, 605, 5, 23, '#b1a57b');
  a.round(30, 414, 140, 34, 2, '#263d39', '#8c9676');
  a.text('STAIRS ↓', 100, 436, 16, '#c4c1a0', 'Georgia', 'center');
  a.text('FLOODED BELOW', 100, 463, 10, '#b3ae83', 'Georgia', 'center');
  // A narrow public-shelter cupboard: ordinary supplies, not another story clue.
  a.round(232, 466, 112, 220, 4, '#3b5346', '#72816a');
  a.rect(243, 480, 90, 149, '#233c37');
  for (const y of [521, 570, 619]) a.rect(243, y, 90, 4, '#74816a');
  for (const [x, y, w] of [
    [251, 504, 49],
    [261, 552, 59],
    [252, 602, 63],
  ] as const) {
    a.round(x, y, w, 14, 3, '#869078');
    a.line(x + 4, y + 8, x + w - 5, y + 8, '#b5b79a55');
  }
  a.rect(249, 642, 29, 24, '#9a9f83');
  a.rect(261, 645, 5, 17, '#5f755f');
  a.rect(255, 651, 17, 5, '#5f755f');
  a.text('LINEN', 288, 455, 12, '#9fa68c', 'Georgia', 'center');
  // A chair pulled away from the cot and a mug left on a small bedside cabinet.
  a.ellipse(628, 696, 74, 6, '#102c2c77');
  a.path(
    [
      [591, 594],
      [644, 589],
      [654, 631],
      [598, 635],
    ],
    '#65715b',
    '#9aa086',
  );
  a.path(
    [
      [596, 600],
      [641, 596],
      [647, 620],
      [603, 624],
    ],
    '#344c41',
  );
  a.line(601, 634, 591, 695, '#263c36', 6);
  a.line(649, 631, 662, 695, '#263c36', 6);
  a.line(592, 651, 656, 645, '#52674f', 3);
  a.rect(714, 607, 80, 85, '#435643', '#728266');
  a.rect(708, 602, 92, 8, '#8c9273');
  a.round(726, 570, 23, 31, 4, '#9fa38a', '#c5c5a3');
  a.ellipse(750, 584, 8, 9, null, '#a7ae8c');
  a.ellipse(737, 571, 10, 3, '#344b40');
  a.line(724, 632, 783, 632, '#213c36', 2);
  a.rect(751, 627, 12, 3, '#9caa85');
  // Local emergency light draws attention toward Daniel while the room edges recede.
  a.glow(938, 532, 260, '222,192,125', 0.13);
  a.line(795, 445, 795, 469, '#1a3332', 4);
  a.round(777, 435, 36, 13, 3, '#939779', '#bab895');
  a.rect(782, 445, 26, 4, '#d3c28b');
  a.path(
    [
      [782, 451],
      [708, 650],
      [1040, 650],
      [807, 451],
    ],
    '#ddc78908',
  );
  // Cot base aligns with the existing purpose-painted Daniel pose and cloth sheet.
  a.ellipse(978, 697, 165, 8, '#10292b99');
  a.round(833, 651, 287, 12, 4, '#77816b', '#a3a58a');
  for (const x of [849, 1084]) {
    a.line(x, 659, x - 5, 697, '#253b37', 9);
    a.line(x - 3, 660, x - 8, 693, '#8d977a', 2);
  }
  a.line(838, 677, 1110, 677, '#42584a', 4);
  a.line(834, 613, 834, 654, '#6e8068', 5);
  a.line(1118, 601, 1118, 654, '#6e8068', 5);
  a.text('REST ROOM · 02', 987, 412, 14, '#a6ac90', 'Georgia', 'center');
  // A second, distinct threshold leads to the lane, gated by the existing farewell.
  a.rect(1315, 474, 116, 226, '#697961');
  a.rect(1326, 486, 94, 214, '#152e32');
  a.rect(1337, 497, 72, 203, '#304a41');
  a.rect(1346, 512, 54, 65, '#182f34', '#7a876b');
  a.line(1373, 514, 1373, 574, '#657a64', 3);
  a.rect(1395, 608, 5, 23, '#c0ad76');
  a.round(1286, 416, 167, 33, 2, '#30463a', '#8c9778');
  a.text('UPPER EXIT →', 1370, 438, 15, '#c6c5a1', 'Georgia', 'center');
  a.text('RESIDENTIAL LANE', 1370, 465, 10, '#a5b18c', 'Georgia', 'center');
  // Worn floor, dust at skirting boards and a subdued patch of reflected window light.
  const ground = c.createLinearGradient(0, floor, 0, 900);
  ground.addColorStop(0, '#334a40');
  ground.addColorStop(1, '#0f2930');
  a.rect(0, floor, width, 900 - floor, ground);
  for (let y = floor + 15; y < 870; y += 32) {
    a.line(0, y, width, y, '#132f3355');
    for (let x = (y % 3) * 60; x < width; x += 189) a.line(x, y, x, y + 31, '#83916d18');
  }
  a.path(
    [
      [854, 704],
      [1047, 704],
      [1143, 773],
      [895, 773],
    ],
    '#9ba98a0a',
  );
  a.line(0, floor + 1, width, floor + 1, '#9da18188', 2);
  for (let i = 0; i < 55; i++) {
    const x = random(i + 80) * width,
      y = floor + 3 + random(i + 30) * 13;
    a.line(x, y, x + 4, y - 1, '#a5a88622');
  }
}

function random(n: number): number {
  const value = Math.sin(n * 91.7 + 73.1) * 48319.321;
  return value - Math.floor(value);
}
