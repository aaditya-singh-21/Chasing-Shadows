import type Phaser from 'phaser';
import { Painter } from './Painter.ts';
import { ROOMS } from '../data/rooms.ts';
import { createStaticTexture } from './StaticTexture.ts';

import { CANAL_TURN_X } from '../data/home.ts';
const WIDTH = ROOMS['residential-lane'].width;
const CHUNK = 1024;

/** Cached local illustration, split into bounded textures rather than frame-time painting. */
export function createLaneArt(scene: Phaser.Scene): void {
  for (let start = 0; start < WIDTH; start += CHUNK) {
    const key = `residential-lane-${start}`;
    createStaticTexture(scene, key, Math.min(CHUNK, WIDTH - start), 900, (context) => {
      context.translate(-start, 0);
      paintLane(new Painter(context));
    });
    scene.add.image(start, 0, key).setOrigin(0).setDepth(8);
  }
}

function paintLane(a: Painter): void {
  const c = a.ctx;
  const sky = c.createLinearGradient(0, 0, 0, 700);
  sky.addColorStop(0, '#102831');
  sky.addColorStop(0.7, '#54645d');
  sky.addColorStop(1, '#273e3d');
  a.rect(0, 0, WIDTH, 900, sky);
  a.glow(1350, 170, 390, '157,172,153', 0.12);
  // Rooflines of a further street, softened by the intervening damp air.
  for (let i = 0; i < 12; i++) {
    const x = i * 181 - 60,
      roof = 145 + Math.sin(i * 2.3) * 40;
    a.rect(x, roof, 140, 480, '#2c4245');
    a.path(
      [
        [x - 12, roof],
        [x + 66, roof - 47],
        [x + 150, roof],
      ],
      '#243c41',
    );
    a.rect(x + 96, roof - 59, 17, 50, '#2a3f42');
    for (let y = roof + 40; y < 520; y += 83)
      for (const dx of [21, 84]) a.rect(x + dx, y, 24, 44, '#415750');
  }
  const mist = c.createLinearGradient(0, 250, 0, 620);
  mist.addColorStop(0, '#8a9e8b00');
  mist.addColorStop(0.7, '#8a9e8b29');
  mist.addColorStop(1, '#8a9e8b00');
  a.rect(0, 230, WIDTH, 420, mist);
  house(a, 310, 345, 260, '#46564c', 0);
  house(a, 1120, 350, 205, '#4d594a', 1);
  house(a, 1495, 360, 155, '#4d5b50', 2);
  // The shelter exit is a recognizable, deliberately framed usable doorway.
  a.rect(0, 290, 295, 415, '#324744');
  a.rect(0, 300, 295, 13, '#78806c');
  a.rect(26, 463, 150, 237, '#5b6757');
  a.round(46, 478, 108, 222, [48, 48, 0, 0], '#142c31', '#7d8a72');
  a.rect(61, 514, 76, 186, '#263f40');
  for (const x of [69, 103]) a.rect(x, 535, 26, 110, '#1d3237', '#52645a');
  a.line(140, 570, 140, 700, '#0d242b', 3);
  a.round(122, 602, 5, 22, 2, '#b6a06a');
  a.rect(37, 695, 127, 5, '#a2a18a');
  a.round(40, 419, 120, 28, 2, '#293c39', '#75816c');
  a.text('SHELTER · UPPER EXIT', 100, 437, 10, '#bdbea2', 'Georgia', 'center');
  a.rect(233, 325, 10, 369, '#203a3a', '#647367');
  a.path(
    [
      [238, 327],
      [238, 363],
      [254, 377],
      [254, 684],
    ],
    null,
    '#617366',
    5,
  );
  a.path(
    [
      [237, 328],
      [237, 363],
      [252, 377],
      [252, 684],
    ],
    null,
    '#253c3c',
    3,
  );
  // A genuine recess for the cycle, with brickwork emerging through worn plaster.
  a.rect(667, 356, 407, 344, '#3e5047');
  a.round(686, 432, 365, 268, [90, 90, 0, 0], '#243b3b', '#7c826c');
  a.round(701, 445, 336, 255, [80, 80, 0, 0], '#172f34');
  const recess = c.createLinearGradient(0, 440, 0, 700);
  recess.addColorStop(0, '#0e252c');
  recess.addColorStop(1, '#34473e');
  a.round(705, 450, 328, 250, [75, 75, 0, 0], recess);
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 6; col++) {
      const x = 716 + col * 50 + (row % 2) * 20;
      a.rect(x, 514 + row * 28, 44, 22, '#43504722', '#9b9b7920');
    }
  a.rect(711, 680, 317, 20, '#253b38');
  a.line(703, 696, 1041, 696, '#7d8670', 2);
  a.round(787, 395, 165, 24, 2, '#4e5d4c', '#6c775f');
  a.text('RESIDENTS’ CYCLE STORE', 869, 411, 10, '#abae91', 'Georgia', 'center');
  // Disused household objects, kept out of the player's walking silhouette.
  a.ellipse(624, 692, 46, 9, '#102b2d77');
  a.path(
    [
      [601, 646],
      [647, 643],
      [641, 688],
      [607, 691],
    ],
    '#4e5f52',
    '#71806b',
  );
  a.ellipse(624, 644, 25, 7, '#283e38', '#7c866d');
  a.line(600, 659, 645, 657, '#8a907333');
  for (const [x, y] of [
    [606, 632],
    [635, 620],
    [624, 610],
    [641, 636],
  ] as const) {
    a.path(
      [
        [624, 646],
        [x, y + 10],
        [x, y],
      ],
      null,
      '#7c8063',
      1.3,
    );
    a.ellipse(x, y, 5, 2, '#6b7758');
  }
  a.round(1082, 631, 29, 61, 4, '#556353', '#7d866c');
  a.ellipse(1097, 631, 18, 5, '#6b7760');
  a.path(
    [
      [1088, 623],
      [1097, 618],
      [1106, 623],
    ],
    null,
    '#90977b',
    2,
  );
  // One fixed lamp warms the threshold; dark windows never imply live occupants.
  a.line(1094, 375, 1094, 437, '#102c30', 5);
  a.path(
    [
      [1094, 384],
      [1063, 384],
      [1055, 397],
    ],
    null,
    '#152f31',
    5,
  );
  a.glow(1055, 418, 190, '219,180,105', 0.2);
  a.path(
    [
      [1037, 399],
      [1072, 399],
      [1066, 433],
      [1043, 433],
    ],
    '#182e2c',
    '#7a8165',
  );
  a.rect(1044, 405, 20, 21, '#c2ac71');
  a.line(1054, 404, 1054, 429, '#5d6046', 2);
  a.path(
    [
      [1029, 400],
      [1055, 389],
      [1080, 400],
    ],
    '#283d36',
    '#8a8e6b',
  );
  // Sagging wires and a line with empty pegs suggest ordinary life interrupted.
  c.strokeStyle = '#132d33';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(220, 251);
  c.bezierCurveTo(700, 353, 1030, 301, 1560, 205);
  c.stroke();
  c.strokeStyle = '#8b927266';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(460, 409);
  c.quadraticCurveTo(800, 482, 1170, 402);
  c.stroke();
  for (const [x, y] of [
    [532, 422],
    [599, 433],
    [930, 436],
    [988, 429],
  ] as const)
    a.line(x, y, x + 2, y + 10, '#a2a083', 3);
  // The rear court wall gives No. 14 a distinct approach, without adding a usable door.
  a.rect(1435, 540, 465, 160, '#44574c');
  for (let y = 558; y < 700; y += 28)
    for (let x = 1440 + ((y / 28) % 2) * 31; x < 1900; x += 67) {
      a.line(x, y, x + 60, y, '#7a836a55');
      a.line(x, y, x, y + 25, '#233f3b66');
    }
  a.rect(1431, 531, 469, 11, '#92967c');
  a.rect(1453, 527, 35, 173, '#596653');
  a.rect(1448, 520, 45, 12, '#a1a18a');
  a.round(1544, 567, 69, 42, 3, '#263f3e', '#a3a384');
  a.text('14', 1579, 598, 28, '#d0c5a0', 'Georgia', 'center');
  // The service door precedes the broken direct approach; No. 14 stays beyond it.
  a.rect(1443, 468, 134, 232, '#142c31', '#8b9279');
  a.rect(1457, 483, 106, 217, '#3e534a', '#78856e');
  a.rect(1470, 499, 80, 70, '#1b3439', '#8b9279');
  a.line(1545, 594, 1545, 617, '#c8b786', 4);
  a.rect(1425, 426, 173, 33, '#2b443d', '#8d9476');
  a.text('APARTMENTS / SERVICE', 1510, 447, 11, '#c9c09a', 'sans-serif', 'center');
  a.path(
    [
      [1680, 542],
      [1730, 526],
      [1745, 568],
      [1776, 549],
      [1794, 585],
      [1840, 555],
      [1900, 572],
      [1900, 700],
      [1680, 700],
    ],
    '#233c3c',
  );
  a.path(
    [
      [1715, 676],
      [1755, 611],
      [1805, 629],
      [1830, 684],
    ],
    '#67715a',
    '#838a6b',
  );
  a.path(
    [
      [1760, 686],
      [1820, 655],
      [1870, 670],
      [1900, 700],
    ],
    '#3c5147',
    '#7c8468',
  );
  a.rect(1740, 475, 90, 42, '#344a42', '#8f9478');
  a.text('No. 14', 1785, 503, 20, '#d0c5a0', 'Georgia', 'center');
  a.text('MERCER STREET', 1675, 591, 13, '#b2b197');
  a.text('COURTYARD →', 1675, 612, 11, '#989f85');
  // The footpath turns away from the walking plane, through the rail.
  const turn = CANAL_TURN_X;
  a.path(
    [
      [turn - 69, 697],
      [turn - 23, 602],
      [turn + 17, 602],
      [turn + 65, 697],
    ],
    '#233d40',
  );
  for (let i = 0; i < 6; i++)
    a.line(turn - 25 - i * 7, 612 + i * 15, turn + 20 + i * 7, 612 + i * 15, '#859488', 2);
  for (const side of [-1, 1]) {
    a.line(turn + side * 69, 681, turn + side * 27, 580, '#162d31', 5);
    for (let i = 0; i < 4; i++)
      a.line(
        turn + side * (69 - i * 13),
        681 - i * 31,
        turn + side * (69 - i * 13),
        699 - i * 28,
        '#243d3e',
        3,
      );
  }
  a.rect(turn - 110, 549, 118, 27, '#314e48', '#a4ab90');
  a.text('CANAL FOOTPATH', turn - 51, 567, 11, '#d8ceac', 'Georgia', 'center');
  // Ground contact remains exactly y=700. Wet paving extends below that plane.
  const road = c.createLinearGradient(0, 700, 0, 900);
  road.addColorStop(0, '#3d514b');
  road.addColorStop(0.25, '#2b4140');
  road.addColorStop(1, '#102b32');
  a.rect(0, 700, WIDTH, 200, road);
  a.line(0, 701, WIDTH, 701, '#92988288', 2);
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 35; col++) {
      const x = col * 61 + (row % 2) * 27,
        y = 706 + row * 19;
      const wear = noise(col + row * 83);
      a.round(x, y, 53 + wear * 5, 13, 3, wear > 0.6 ? '#6a79642b' : '#122d3244', '#8f957420');
    }
  for (const [x, y, w] of [
    [300, 730, 165],
    [933, 719, 150],
    [1230, 750, 200],
    [1630, 724, 110],
  ] as const) {
    a.ellipse(x, y, w, 9, '#97a99b13');
    a.line(x - w * 0.7, y, x + w * 0.6, y - 2, '#a9b7a23b');
  }
  for (let i = 0; i < 14; i++) {
    const y = 704 + i * 5;
    a.line(
      1029 - noise(i) * 16,
      y,
      1078 + noise(i + 2) * 25,
      y,
      `rgba(214,176,105,${0.13 * (1 - i / 14)})`,
      2,
    );
  }
  a.rect(1180, 702, 90, 15, '#142e32');
  for (let x = 1185; x < 1266; x += 9) a.line(x, 705, x + 2, 714, '#667869', 2);
  for (let i = 0; i < 65; i++) {
    const x = noise(i + 27) * WIDTH,
      y = 697 + noise(i + 77) * 36;
    a.path(
      [
        [x, y],
        [x + 4, y - 2],
        [x + 8, y + 2],
        [x + 2, y + 3],
      ],
      i % 3 ? '#8a805548' : '#a79b6855',
    );
  }
  bicycle(a);
  // Restrained foreground fragments frame the lane rather than blocking the traveller.
  a.rect(0, 702, 18, 198, '#102a30');
  a.path(
    [
      [1885, 900],
      [1882, 731],
      [1860, 691],
      [1867, 665],
    ],
    null,
    '#132e32',
    9,
  );
  for (let i = 0; i < 16; i++) {
    const x = 1830 + noise(i) * 70,
      y = 668 + noise(i + 10) * 170;
    a.line(1885, 862, x, y, '#1c3736', 2);
    a.ellipse(x, y, 8, 3, '#304b3c');
  }
}

function noise(n: number): number {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function house(
  a: Painter,
  x: number,
  width: number,
  roof: number,
  color: string,
  variant: number,
): void {
  a.rect(x, roof, width, 700 - roof, color);
  a.path(
    [
      [x - 18, roof],
      [x + width * 0.52, roof - 66],
      [x + width + 17, roof],
    ],
    '#263c3c',
    '#687466',
  );
  a.line(x - 18, roof + 4, x + width + 17, roof + 4, '#1b3437', 7);
  a.rect(x + width - 67, roof - 76, 26, 56, '#4b594d');
  a.rect(x + width - 72, roof - 79, 36, 9, '#78816a');
  for (let y = roof + 28; y < 700; y += 18) {
    a.line(x + 5, y, x + width - 5, y, '#c2c09b0b');
  }
  for (let i = 0; i < 35; i++) {
    const px = x + noise(i + variant * 12) * (width - 40),
      py = roof + 25 + noise(i + 80) * (655 - roof);
    a.path(
      [
        [px, py],
        [px + 23, py - 3],
        [px + 40, py + 17],
        [px + 5, py + 28],
      ],
      i % 3 ? '#142e3312' : '#9b9d7c16',
    );
  }
  for (const dx of [43, width - 118]) {
    for (const y of [roof + 52, roof + 206]) {
      if (y > 550) continue;
      a.rect(x + dx - 9, y - 9, 84, 117, '#717b65');
      a.rect(x + dx, y, 66, 98, '#192f34');
      a.path(
        [
          [x + dx + 5, y + 5],
          [x + dx + 28, y + 5],
          [x + dx + 62, y + 88],
          [x + dx + 36, y + 88],
        ],
        '#8a9c8820',
      );
      a.line(x + dx + 33, y, x + dx + 33, y + 98, '#63705d', 3);
      a.line(x + dx, y + 42, x + dx + 66, y + 42, '#63705d', 3);
      a.rect(x + dx - 14, y + 100, 94, 8, '#94977a');
      a.rect(x + dx - 10, y + 108, 87, 6, '#1b3635');
      if (variant === 1) {
        a.path(
          [
            [x + dx, y + 96],
            [x + dx + 13, y + 60],
            [x + dx + 18, y + 10],
          ],
          null,
          '#c0b8991e',
          5,
        );
      }
    }
  }
  a.line(x + width - 10, roof + 6, x + width - 10, 695, '#203b3b', 6);
  a.line(x + width - 8, roof + 6, x + width - 8, 695, '#a2a48344');
  a.path(
    [
      [x + 18, roof + 150],
      [x + 34, roof + 190],
      [x + 28, roof + 230],
      [x + 45, roof + 249],
    ],
    null,
    '#1c363544',
  );
  a.rect(x, 679, width, 21, '#283f39');
}

function bicycle(a: Painter): void {
  const rear = 780,
    front = 937,
    hubY = 653,
    radius = 42;
  a.ellipse(860, 696, 142, 6, '#0b252b99');
  for (const x of [rear, front]) {
    a.ellipse(x, hubY, radius + 3, radius + 3, '#152b2c', '#172d2e');
    a.ellipse(x, hubY, radius - 2, radius - 2, '#243d3c', '#899580');
    for (let i = 0; i < 16; i++) {
      const angle = (i * Math.PI) / 8;
      a.line(
        x,
        hubY,
        x + Math.cos(angle) * (radius - 3),
        hubY + Math.sin(angle) * (radius - 3),
        '#acb49a55',
        0.7,
      );
    }
    a.ellipse(x, hubY, 4, 4, '#b0b59b', '#435b50');
    // Thin mudguard catches the same light as the rims.
    a.ctx.beginPath();
    a.ctx.arc(x, hubY, radius + 6, Math.PI * 1.05, Math.PI * 1.94);
    a.ctx.strokeStyle = '#778b7b';
    a.ctx.lineWidth = 2;
    a.ctx.stroke();
  }
  const tube = (points: readonly (readonly [number, number])[]) => {
    a.path(points, null, '#122c2e', 6);
    a.path(points, null, '#657e70', 3);
    a.path(points, null, '#a1aa8655', 1);
  };
  tube([
    [rear, hubY],
    [819, 593],
    [850, 652],
    [rear, hubY],
  ] as const);
  tube([
    [819, 593],
    [903, 587],
    [850, 652],
  ] as const);
  tube([
    [903, 587],
    [front, hubY],
  ] as const);
  tube([
    [rear, hubY],
    [821, 607],
  ] as const);
  a.line(819, 593, 815, 578, '#899b83', 3);
  a.round(799, 574, 34, 8, 4, '#222f2b', '#8a8d70');
  a.path(
    [
      [903, 589],
      [896, 568],
      [910, 559],
      [928, 561],
    ],
    null,
    '#81957f',
    3,
  );
  a.line(922, 560, 937, 564, '#243d38', 6);
  a.line(903, 592, 901, 639, '#1b3333');
  a.ellipse(850, 652, 12, 12, '#283f38', '#8e9a7e');
  a.path(
    [
      [850, 642],
      [787, 645],
      [785, 661],
      [850, 663],
    ],
    null,
    '#9da88a66',
  );
  a.line(849, 652, 861, 668, '#9aa286', 3);
  a.line(856, 668, 870, 668, '#162d2d', 5);
  a.line(850, 652, 839, 638, '#82947a', 2);
  a.line(833, 638, 845, 638, '#243e36', 4);
  // Bent rear rack, wire stays and a visible twine repair add believable personal wear.
  a.path(
    [
      [746, 594],
      [795, 591],
      [806, 596],
    ],
    null,
    '#7b8d76',
    3,
  );
  a.line(754, 595, rear, hubY, '#617b6c', 2);
  a.line(790, 594, rear, hubY, '#617b6c', 2);
  for (let x = 769; x < 784; x += 3) a.line(x, 589, x + 3, 597, '#c5b58a', 1.4);
  a.line(789, 595, 800, 615, '#c6b68b');
  a.path(
    [
      [793, 609],
      [815, 605],
      [820, 628],
      [798, 632],
    ],
    '#b1a782',
    '#6c7559',
  );
  a.text('THOMAS', 797, 618, 4.5, '#364a3e');
  a.text('T · 07', 800, 625, 5, '#364a3e');
  a.line(860, 658, 870, 694, '#344b40', 2);
  a.line(866, 694, 877, 695, '#344b40', 2);
  // A few tiny chips avoid a uniform freshly minted frame.
  a.line(858, 590, 866, 590, '#b5ac7d', 1);
  a.line(811, 609, 809, 614, '#a39a70', 1.5);
}
