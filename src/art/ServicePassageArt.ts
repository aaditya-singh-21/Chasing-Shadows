import type Phaser from 'phaser';
import { Painter } from './Painter.ts';
import { createStaticTexture } from './StaticTexture.ts';
import { ROOMS, SERVICE_OBSTACLES, TROLLEY } from '../data/rooms.ts';

const BAY_WIDTH = 768,
  GROUND_WIDTH = 512;

/** Repeated tunnel bays share a texture; unique props stay small and reusable. */
export function createServicePassageArt(scene: Phaser.Scene): void {
  const room = ROOMS['service-passage'];
  const paint = (key: string, w: number, h: number, draw: (a: Painter) => void) =>
    createStaticTexture(scene, key, w, h, (c) => draw(new Painter(c)));
  paint('service-bay', BAY_WIDTH, 700, bay);
  paint('service-ground', GROUND_WIDTH, 200, ground);
  paint('service-door', 190, 290, door);
  paint('service-buffer', 140, 180, buffer);
  paint('service-guard', 70, 40, guard);
  paint('service-trolley', 320, 224, trolley);
  paint('service-wheel', 48, 48, wheel);
  for (let x = 0; x < room.width; x += BAY_WIDTH)
    scene.add
      .image(x, 0, 'service-bay')
      .setOrigin(0)
      .setDepth(8)
      .setCrop(0, 0, Math.min(BAY_WIDTH, room.width - x), 700);
  for (let x = 0; x < room.width; x += GROUND_WIDTH)
    scene.add
      .image(x, room.floor, 'service-ground')
      .setOrigin(0)
      .setDepth(8)
      .setCrop(0, 0, Math.min(GROUND_WIDTH, room.width - x), 200);
  const dragStart = TROLLEY.stopX - TROLLEY.brakingDistance - 24;
  const railEnd = TROLLEY.bufferX + 45 - dragStart;
  paint('service-arrestor-bed', room.width - dragStart, 50, (a) => {
    const sand = a.ctx.createLinearGradient(0, 0, railEnd, 0);
    sand.addColorStop(0, '#9e8d5f00');
    sand.addColorStop(0.3, '#9e8d5f66');
    sand.addColorStop(1, '#6c6b4cbb');
    a.rect(0, 4, railEnd, 42, sand);
    for (let i = 0; i < 80; i++) {
      const x = noise(i + 73) * railEnd,
        y = 8 + noise(i + 11) * 34;
      a.ellipse(x, y, 1.5, 1, '#aba47a77');
    }
    a.rect(railEnd, 0, room.width - dragStart - railEnd, 50, '#2b443e');
    a.line(0, 26, railEnd, 26, '#aab194', 3);
    a.line(railEnd, 17, railEnd, 33, '#73836c', 3);
    a.line(0, 49, room.width - dragStart, 49, '#a3a68a', 2);
  });
  scene.add.image(dragStart, 650, 'service-arrestor-bed').setOrigin(0).setDepth(9);
  for (const d of room.doors) {
    scene.add.image(d.x, room.floor, 'service-door').setOrigin(0.5, 1).setDepth(10);
  }
  // Bake labels into tiny dedicated textures rather than creating text canvases per visit.
  paint('service-entry-sign', 180, 42, (a) => {
    a.rect(0, 0, 180, 42, '#263f3a', '#89957a');
    a.text('← WORKSHOP', 90, 26, 16, '#c3c4a3', 'Georgia', 'center');
  });
  paint('service-shelter-sign', 200, 58, (a) => {
    a.rect(0, 0, 200, 58, '#3d5746', '#a0ad86');
    a.text('SHELTER →', 100, 25, 21, '#d5cda8', 'Georgia', 'center');
    a.text('CLEAR OF THE TRACK', 100, 45, 10, '#aebd96', 'Georgia', 'center');
  });
  scene.add.image(room.doors[0]!.x, room.floor - 285, 'service-entry-sign').setDepth(11);
  scene.add.image(room.doors[1]!.x, room.floor - 295, 'service-shelter-sign').setDepth(11);
  scene.add.image(TROLLEY.bufferX, TROLLEY.railY, 'service-buffer').setOrigin(0.5, 1).setDepth(19);
  for (const x of SERVICE_OBSTACLES)
    scene.add.image(x, room.floor, 'service-guard').setOrigin(0.5, 1).setDepth(21);
  paint('service-safety-light', 400, 550, (a) => {
    a.glow(220, 300, 215, '216,187,111', 0.14);
    a.path(
      [
        [150, 90],
        [90, 500],
        [360, 500],
        [220, 90],
      ],
      '#e2c78b0b',
    );
  });
  scene.add.image(2430, 140, 'service-safety-light').setOrigin(0).setDepth(9);
}

function bay(a: Painter): void {
  const c = a.ctx;
  const wall = c.createLinearGradient(0, 0, 0, 700);
  wall.addColorStop(0, '#122c33');
  wall.addColorStop(0.55, '#3d534c');
  wall.addColorStop(1, '#243e3c');
  a.rect(0, 0, BAY_WIDTH, 700, wall);
  // Recessed brick vault, steel ribs, bolted plates and damp patches.
  a.round(40, 145, 680, 510, [155, 155, 0, 0], '#233e40', '#5f7164');
  a.round(59, 164, 640, 490, [142, 142, 0, 0], '#1b3539');
  for (let row = 0; row < 15; row++)
    for (let col = 0; col < 11; col++) {
      const x = 66 + col * 57 + (row % 2) * 25,
        y = 290 + row * 24;
      if (x + 50 < 699) a.rect(x, y, 50, 20, row % 3 ? '#58706412' : '#79907a16', '#8d9b7d18');
    }
  a.rect(0, 0, 25, 665, '#263f3e');
  a.rect(7, 0, 5, 665, '#8c998037');
  for (let y = 135; y < 650; y += 85) a.ellipse(16, y, 3, 3, '#a0a989', '#1c3433');
  a.rect(25, 105, 743, 17, '#233a3b');
  a.line(25, 104, 768, 104, '#85927a55', 3);
  for (const y of [202, 224]) {
    a.line(23, y, 768, y, '#172e33', 13);
    a.line(23, y - 3, 768, y - 3, '#6d7e6b', 3);
  }
  for (const x of [125, 346, 585]) {
    a.rect(x, 192, 8, 43, '#344a42', '#8a987a');
  }
  a.path(
    [
      [133, 240],
      [133, 259],
      [157, 281],
      [157, 595],
      [190, 625],
    ],
    null,
    '#192f33',
    9,
  );
  a.path(
    [
      [133, 240],
      [133, 259],
      [157, 281],
      [157, 595],
      [190, 625],
    ],
    null,
    '#71816b55',
    3,
  );
  a.rect(218, 307, 180, 121, '#4f6354', '#81917555');
  a.rect(228, 318, 160, 99, '#192f35');
  for (let x = 235; x < 385; x += 14) a.line(x, 324, x, 410, '#617764', 4);
  a.rect(240, 439, 140, 11, '#4d6252');
  a.text('SERVICE LINE · 07', 310, 467, 11, '#8e9c83', 'Georgia', 'center');
  a.round(480, 445, 70, 127, 3, '#465e4e', '#83927655');
  a.rect(491, 462, 47, 33, '#1c3736');
  a.line(499, 478, 520, 472, '#aca77e', 2);
  a.ellipse(514, 525, 8, 8, '#243c35', '#92997a');
  a.rect(504, 548, 22, 4, '#a29268');
  for (let i = 0; i < 28; i++) {
    const x = noise(i) * 640 + 70,
      y = noise(i + 34) * 400 + 245;
    a.line(x, y, x - 3, y + 25 + noise(i + 12) * 45, '#102d3230', 2 + noise(i) * 5);
  }
  // Recessed rail bed sits behind the foreground inspection path.
  a.rect(0, 651, BAY_WIDTH, 49, '#172f33');
  for (let x = 0; x < BAY_WIDTH; x += 48) {
    a.path(
      [
        [x, 665],
        [x + 15, 657],
        [x + 42, 690],
        [x + 29, 696],
      ],
      '#4b5144',
      '#80836a33',
    );
    a.rect(x + 12, 667, 7, 4, '#919b7b');
  }
  a.line(0, TROLLEY.railY - 12, BAY_WIDTH, TROLLEY.railY - 12, '#8c9980', 3);
  a.line(0, TROLLEY.railY, BAY_WIDTH, TROLLEY.railY, '#b0b398', 4);
  a.line(0, TROLLEY.railY + 4, BAY_WIDTH, TROLLEY.railY + 4, '#0d252c', 3);
  a.rect(0, 694, BAY_WIDTH, 6, '#6e7b64');
  a.line(0, 699, BAY_WIDTH, 699, '#a3a68a', 2);
  a.glow(635, 340, 130, '181,166,106', 0.055);
  a.round(610, 303, 57, 14, 3, '#71806a');
  a.rect(617, 317, 43, 3, '#aaa578');
  a.path(
    [
      [622, 324],
      [582, 494],
      [709, 494],
      [656, 324],
    ],
    '#d0c18a05',
  );
}

function ground(a: Painter): void {
  const shade = a.ctx.createLinearGradient(0, 0, 0, 200);
  shade.addColorStop(0, '#3b5146');
  shade.addColorStop(1, '#102a31');
  a.rect(0, 0, GROUND_WIDTH, 200, shade);
  for (let y = 13; y < 190; y += 31) {
    a.line(0, y, GROUND_WIDTH, y, '#9ba2811c');
    for (let x = (y % 3) * 35; x < GROUND_WIDTH; x += 128) a.line(x, y, x, y + 30, '#122e3355');
  }
  a.line(0, 1, GROUND_WIDTH, 1, '#a0a98755');
  a.ellipse(325, 28, 100, 7, '#9ead9412');
  a.line(250, 29, 383, 27, '#b3bba02b');
  for (let i = 0; i < 22; i++) {
    const x = noise(i + 19) * GROUND_WIDTH,
      y = noise(i + 70) * 30;
    a.line(x, y, x + 3, y + 1, '#99a28233', 1.3);
  }
}

function door(a: Painter): void {
  a.rect(15, 45, 160, 245, '#536954');
  a.rect(28, 57, 135, 233, '#0d282e');
  a.rect(40, 68, 111, 222, '#2c473e', '#869579');
  a.rect(52, 83, 87, 70, '#172f34', '#738970');
  a.line(95, 84, 95, 150, '#667f63', 3);
  a.rect(129, 188, 5, 25, '#c0b17d');
  a.line(33, 285, 159, 285, '#bcc09a', 4);
  a.path(
    [
      [4, 290],
      [4, 52],
      [13, 52],
      [13, 290],
    ],
    '#817c50',
  );
  for (let y = 65; y < 290; y += 26)
    a.path(
      [
        [4, y],
        [13, y - 8],
        [13, y + 3],
        [4, y + 11],
      ],
      '#283e36',
    );
}

function buffer(a: Painter): void {
  a.path(
    [
      [15, 180],
      [35, 69],
      [52, 69],
      [75, 180],
    ],
    '#35483d',
    '#899779',
  );
  a.path(
    [
      [67, 180],
      [83, 76],
      [99, 76],
      [124, 180],
    ],
    '#253d36',
    '#788c70',
  );
  a.round(18, 67, 109, 25, 4, '#9c8d59', '#c6ba87');
  for (let x = 25; x < 119; x += 24)
    a.path(
      [
        [x, 69],
        [x + 12, 69],
        [x + 25, 90],
        [x + 13, 90],
      ],
      '#2a3b32',
    );
  a.ellipse(33, 111, 12, 12, '#182f2f', '#839275');
  a.ellipse(105, 111, 12, 12, '#182f2f', '#839275');
  a.line(41, 126, 28, 169, '#839373', 4);
  a.text('ARRESTOR', 72, 49, 10, '#a7b18f', 'Georgia', 'center');
}

function guard(a: Painter): void {
  a.path(
    [
      [0, 40],
      [9, 5],
      [21, 0],
      [58, 0],
      [70, 40],
    ],
    '#5d6750',
    '#a3a17a',
  );
  a.path(
    [
      [2, 38],
      [12, 9],
      [20, 7],
      [12, 38],
    ],
    '#afa36b',
  );
  a.path(
    [
      [24, 38],
      [32, 6],
      [42, 6],
      [35, 38],
    ],
    '#aa9e67',
  );
  a.path(
    [
      [48, 38],
      [55, 6],
      [61, 10],
      [65, 38],
    ],
    '#aa9e67',
  );
  a.line(5, 37, 68, 37, '#162e30', 3);
  a.ellipse(21, 17, 2, 2, '#bfc29a');
  a.ellipse(56, 17, 2, 2, '#bfc29a');
}

function trolley(a: Painter): void {
  a.ellipse(162, 215, 137, 5, '#091f2788');
  // Underframe, suspension, coupler and steel deck; wheels are separate rotating images.
  a.rect(35, 169, 250, 21, '#273f3c', '#80917b');
  a.rect(24, 160, 273, 10, '#86977a');
  a.rect(49, 190, 228, 8, '#183332');
  for (const x of [67, 243]) {
    a.rect(x - 16, 184, 32, 12, '#4e6654');
    for (let dx = -10; dx < 15; dx += 6) a.line(x + dx, 188, x + dx + 3, 196, '#9da98b', 1.5);
  }
  a.round(296, 177, 20, 11, 3, '#536d59', '#a1ac8a');
  a.rect(309, 168, 5, 26, '#243c34');
  a.rect(44, 86, 125, 73, '#5b6b52', '#9caa86');
  a.rect(50, 93, 113, 56, '#405844');
  for (const x of [54, 145]) a.rect(x, 89, 8, 70, '#8c9471');
  a.line(57, 137, 152, 103, '#8e9b77', 7);
  a.line(57, 137, 152, 103, '#b3b68f55', 1);
  a.round(174, 58, 98, 100, 7, '#4b6652', '#8fa17d');
  a.rect(183, 68, 77, 60, '#263f38');
  for (let x = 189; x < 257; x += 10) a.line(x, 75, x, 120, '#6d8467', 3);
  a.ellipse(224, 143, 9, 9, '#243d35', '#9ba783');
  a.path(
    [
      [175, 57],
      [183, 43],
      [254, 43],
      [271, 58],
    ],
    '#7b8b6b',
    '#a3ad86',
  );
  a.line(183, 52, 268, 153, '#ad9a6c', 4);
  a.rect(43, 172, 236, 4, '#bdac71');
  for (let x = 48; x < 278; x += 28)
    a.path(
      [
        [x, 173],
        [x + 10, 173],
        [x + 19, 183],
        [x + 9, 183],
      ],
      '#263b32',
    );
  a.round(75, 106, 61, 24, 2, '#2d463a', '#829374');
  a.text('CTA · 07', 105, 122, 10, '#b6bb91', 'Georgia', 'center');
  a.path(
    [
      [37, 155],
      [37, 112],
      [27, 97],
      [27, 59],
    ],
    null,
    '#8c9c7c',
    5,
  );
  a.line(26, 61, 11, 64, '#283d32', 7);
  a.path(
    [
      [28, 90],
      [16, 122],
      [20, 166],
    ],
    null,
    '#b3a67b',
    2,
  );
  // Brake cable hangs loose; this is a maintenance trolley, with no driver or creature.
  a.path(
    [
      [17, 120],
      [10, 151],
      [26, 171],
      [13, 190],
    ],
    null,
    '#1c3331',
    3,
  );
  a.line(263, 151, 282, 159, '#8b9977', 5);
  a.round(276, 139, 17, 18, 3, '#273e33', '#b5b387');
  a.rect(288, 143, 4, 11, '#ddc98c');
}

function wheel(a: Painter): void {
  a.ellipse(24, 24, 22, 22, '#142e30', '#94a385');
  a.ellipse(24, 24, 17, 17, '#344f40', '#667f60');
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    a.line(24, 24, 24 + Math.cos(angle) * 15, 24 + Math.sin(angle) * 15, '#849878', 2);
  }
  a.ellipse(24, 24, 5, 5, '#9aa987', '#263e32');
}

function noise(n: number): number {
  const x = Math.sin(n * 131.7 + 73.1) * 43129.97;
  return x - Math.floor(x);
}
