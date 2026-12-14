import type Phaser from 'phaser';
import { Painter } from './Painter.ts';
import { createStaticTexture } from './StaticTexture.ts';
import { UPSTAIRS } from '../data/home.ts';

// A single half-resolution interior plate. Coordinates below are in painted pixels.
function workroom(a: Painter): void {
  const wall = a.ctx.createLinearGradient(0, 65, 740, 350);
  wall.addColorStop(0, '#223639');
  wall.addColorStop(0.43, '#52605a');
  wall.addColorStop(1, '#504737');
  a.rect(0, 0, 768, 430, wall);
  for (let i = 0; i < 100; i++) {
    const x = (i * 97) % 768,
      y = 85 + ((i * 51) % 255);
    a.line(x, y, x + 4 + (i % 11), y - 1, '#cbc09d0e');
  }
  a.rect(0, 265, 768, 85, '#3e4a40');
  for (let x = 5; x < 768; x += 38) a.rect(x, 272, 32, 68, '#36473f', '#5e6855');
  a.line(0, 264, 768, 264, '#8e8870', 3);
  a.path(
    [
      [0, 0],
      [768, 0],
      [768, 75],
      [352, 51],
      [0, 144],
    ],
    '#263536',
  );
  for (let x = -50; x < 850; x += 84) {
    const end = x < 352 ? 136 - x * 0.24 : 40 + (x - 352) * 0.056;
    a.line(x, 0, x - 32, end, '#172d30', 9);
    a.line(x + 4, 0, x - 28, end, '#52605a', 1);
  }
  a.path(
    [
      [0, 125],
      [352, 36],
      [768, 59],
      [768, 75],
      [353, 52],
      [0, 146],
    ],
    '#4e483a',
    '#84785d',
  );
  // The view through the sash: a low bridge and its reflection between slate roofs.
  const wx = UPSTAIRS.window / 2 - 75;
  const sky = a.ctx.createLinearGradient(0, 109, 0, 248);
  sky.addColorStop(0, '#748d91');
  sky.addColorStop(0.58, '#c3baa0');
  sky.addColorStop(1, '#617e7c');
  a.rect(wx - 8, 101, 166, 155, '#263a39', '#a59b7d');
  a.rect(wx, 108, 150, 140, sky);
  for (let i = 0; i < 9; i++) {
    const x = wx + i * 17,
      y = 160 + ((i * 13) % 22);
    a.rect(x, y, 16, 38, '#576e70');
    a.path(
      [
        [x - 1, y],
        [x + 7, y - 7],
        [x + 17, y],
      ],
      '#4b6367',
    );
    a.line(x + 12, y - 5, x + 12, y - 12, '#596c6c', 3);
  }
  a.rect(wx, 191, 150, 56, '#82968e');
  for (let i = 0; i < 38; i++) {
    const x = wx + ((i * 17) % 137);
    a.line(x, 194 + ((i * 13) % 51), x + 8, 194 + ((i * 13) % 51), '#c6bfa074');
  }
  a.line(wx, 188, wx + 150, 188, '#40585a', 4);
  for (let i = 0; i < 5; i++) a.rect(wx + 7 + i * 31, 189, 4, 12, '#485d5b');
  a.line(wx + 76, 108, wx + 76, 248, '#384b49', 4);
  a.line(wx, 171, wx + 150, 171, '#435452', 3);
  a.rect(wx - 13, 249, 176, 7, '#a39b7e', '#485547');
  a.rect(wx - 13, 98, 176, 4, '#a8a38a');
  // Damp glass catches the pale light. A short drape of ivy hangs beyond the jamb.
  for (let i = 0; i < 28; i++) {
    const x = wx + 4 + ((i * 43) % 141),
      y = 114 + ((i * 37) % 122);
    a.line(x, y, x - 1, y + 3 + (i % 7), '#d8dbbe38');
  }
  a.path(
    [
      [wx, 109],
      [wx + 41, 109],
      [wx + 7, 207],
      [wx, 218],
    ],
    '#e6e5bd12',
  );
  a.path(
    [
      [wx + 98, 110],
      [wx + 128, 110],
      [wx + 83, 245],
      [wx + 78, 245],
    ],
    '#e6e5bd18',
  );
  for (let i = 0; i < 8; i++) {
    const x = wx + 134 + ((i * 3) % 14),
      y = 114 + i * 5;
    a.line(x, y, x - 2, y + 7, '#536952', 1);
    a.ellipse(x - 4, y + 4, 4, 2, '#586b55');
  }
  // A peg rail and the coat sleeve left inside out at the elbow.
  a.rect(88, 186, 57, 5, '#746c53', '#8a846a');
  for (const x of [95, 114, 136]) a.ellipse(x, 190, 2, 3, '#a79a78');
  a.path(
    [
      [109, 193],
      [116, 192],
      [126, 201],
      [132, 235],
      [124, 239],
      [118, 219],
      [123, 256],
      [99, 255],
      [104, 216],
      [98, 231],
      [92, 229],
      [99, 201],
    ],
    '#657364',
    '#87917c',
  );
  a.line(113, 201, 108, 248, '#354e48', 2);
  a.line(101, 248, 118, 250, '#9b9b804d', 2);
  // Dark stair opening with balusters following the descending rail.
  a.path(
    [
      [10, 280],
      [90, 242],
      [105, 248],
      [105, 350],
      [10, 350],
    ],
    '#1b3032',
  );
  for (let i = 0; i < 7; i++)
    a.line(14 + i * 13, 347 - i * 6, 28 + i * 13, 347 - i * 6, '#737666', 2);
  for (let i = 0; i < 6; i++)
    a.line(17 + i * 16, 292 - i * 8, 17 + i * 16, 343 - i * 7, '#616953', 3);
  a.line(12, 293, 104, 247, '#a59775', 5);
  // Floorboards are foreshortened toward the wall.
  a.rect(0, 350, 768, 80, '#3e4037');
  a.line(0, 350, 768, 350, '#a09270', 2);
  for (let x = -80; x < 840; x += 54) a.line(x, 351, x * 1.21 - 80, 430, '#273735', 1);
  for (const y of [357, 371, 395]) a.line(0, y, 768, y, '#66624d', 1);
  // Faded woven runner.
  a.path(
    [
      [134, 354],
      [620, 354],
      [660, 375],
      [102, 375],
    ],
    '#69664e',
    '#9b8a65',
  );
  for (let x = 141; x < 615; x += 10) a.line(x, 357, x + 3, 370, '#434f4655', 2);
  const desk = UPSTAIRS.invitation / 2;
  // An empty cane chair with bowed rails, a split spool and a brass cutting lamp.
  a.round(desk - 89, 271, 36, 44, 6, '#594f3a', '#998968');
  for (let x = desk - 84; x < desk - 55; x += 5) a.line(x, 277, x, 301, '#a49a73');
  a.line(desk - 88, 314, desk - 91, 348, '#594e39', 4);
  a.line(desk - 56, 314, desk - 52, 348, '#594e39', 4);
  a.rect(desk - 89, 311, 37, 5, '#a19773');
  a.rect(desk - 44, 290, 105, 9, '#8d7856', '#bcaa80');
  for (const x of [desk - 39, desk + 53]) {
    a.path(
      [
        [x, 299],
        [x + 6, 299],
        [x + 4, 349],
        [x + 1, 349],
      ],
      '#5a4d38',
      '#857453',
    );
  }
  a.rect(desk - 36, 299, 84, 11, '#6d6047');
  a.ellipse(desk + 7, 304, 3, 1.5, '#baa57a');
  a.glow(desk + 27, 264, 79, '229,184,107', 0.34);
  a.line(desk + 37, 288, desk + 37, 249, '#b09b6b', 2);
  a.path(
    [
      [desk + 25, 245],
      [desk + 44, 245],
      [desk + 51, 258],
      [desk + 18, 258],
    ],
    '#c9b38a',
    '#716448',
  );
  a.path(
    [
      [desk - 33, 287],
      [desk - 20, 267],
      [desk + 11, 275],
      [desk - 1, 291],
    ],
    '#e2d4ad',
    '#958b6c',
  );
  a.path(
    [
      [desk - 33, 287],
      [desk - 11, 280],
      [desk - 1, 291],
    ],
    '#c5b28e',
    '#a39475',
  );
  a.path(
    [
      [desk - 20, 267],
      [desk - 10, 281],
      [desk + 11, 275],
    ],
    '#eee0c4',
    '#ae9873',
  );
  // Bolts of cloth lean together under the cutting table, wound around cardboard cores.
  for (let i = 0; i < 4; i++) {
    const x = desk + 13 + i * 8,
      y = 316 + (i % 2) * 4;
    a.path(
      [
        [x, y],
        [x + 6, y - 1],
        [x + 1, 347],
        [x - 6, 347],
      ],
      ['#88846b', '#6a796d', '#988c72', '#7e7360'][i]!,
    );
    a.ellipse(x + 3, y, 3.5, 1.5, '#b3aa8c', '#67604d');
    a.line(x + 2, y + 8, x - 2, 343, '#c6b79455');
  }
  a.line(desk - 21, 279, desk - 10, 284, '#998767');
  a.line(desk - 10, 284, desk + 3, 282, '#998767');
  a.ellipse(desk - 36, 286, 3, 2, null, '#afa98b');
  a.ellipse(desk - 32, 283, 3, 2, null, '#afa98b');
  a.line(desk - 32, 285, desk - 18, 289, '#a8ac98');
  // A jar of pressed stems and test prints clipped above the work surface.
  a.path(
    [
      [desk + 3, 289],
      [desk + 2, 280],
      [desk + 4, 275],
      [desk + 11, 275],
      [desk + 13, 288],
    ],
    '#788879',
    '#afb4a055',
  );
  for (let i = 0; i < 5; i++) {
    const x = desk - 1 + i * 4,
      y = 260 - ((i * 7) % 12);
    a.line(desk + 6, 282, x, y, '#6e7252');
    a.ellipse(x, y, 2.5, 1.7, '#b7a17a');
    a.ellipse(x + 1, y - 2, 1.4, 2, '#aa906a');
  }
  a.path(
    [
      [desk - 50, 162],
      [desk - 15, 168],
      [desk + 12, 165],
      [desk + 43, 157],
    ],
    null,
    '#8b8067',
    1,
  );
  for (let i = 0; i < 3; i++) {
    const x = desk - 40 + i * 27,
      y = 166 + (i % 2) * 2;
    a.path(
      [
        [x, y],
        [x + 16, y - 1],
        [x + 19, y + 25],
        [x + 1, y + 27],
      ],
      i === 1 ? '#a2a28a' : '#baaf8a',
      '#716e58',
    );
    a.ellipse(x + 8, y + 8, 3, 4, null, '#7d846e');
    a.line(x + 4, y + 16, x + 15, y + 15, '#838872');
    a.rect(x + 6, y - 3, 2, 5, '#5b5544');
  }
  // Packing box, patterned offcuts, pencil shelf and a folded map.
  const shelf = UPSTAIRS.note / 2;
  a.rect(shelf - 36, 292, 87, 6, '#9a8663', '#b4a17d');
  for (const x of [shelf - 27, shelf + 41])
    a.path(
      [
        [x, 299],
        [x + 4, 299],
        [x, 316],
        [x - 6, 316],
      ],
      '#665b44',
    );
  a.rect(shelf - 30, 276, 32, 16, '#937854', '#bb9c72');
  a.path(
    [
      [shelf - 30, 275],
      [shelf - 40, 267],
      [shelf - 9, 267],
      [shelf + 2, 275],
    ],
    '#b39871',
  );
  a.rect(shelf - 25, 274, 15, 14, '#b9a87b');
  for (let i = 0; i < 4; i++) a.line(shelf - 24 + i * 4, 274, shelf - 24 + i * 4, 287, '#67755a');
  a.path(
    [
      [shelf + 8, 291],
      [shelf + 17, 280],
      [shelf + 36, 284],
      [shelf + 31, 292],
    ],
    '#cbbd96',
    '#847b5e',
  );
  for (let i = 0; i < 3; i++) a.line(shelf + 16 + i * 4, 287, shelf + 18 + i * 4, 283, '#647268');
  a.rect(shelf - 52, 176, 82, 68, '#594d39', '#a69670');
  for (let i = 0; i < 4; i++) {
    const x = shelf - 46 + i * 18,
      y = 183 + ((i * 7) % 10);
    a.rect(x, y, 15, 34 + (i % 3) * 5, ['#ac9f79', '#86937d', '#baa983', '#80918a'][i]!);
    for (let j = 0; j < 5; j++)
      a.line(x + 3, y + 9 + j * 3, x + 11 - (j % 3), y + 9 + j * 3, '#635f4e55');
    a.ellipse(x + 7, y + 3, 1, 1, '#534b39');
  }
  // Let the far wall and front floor fall into the same shade as the room surround.
  const shade = a.ctx.createLinearGradient(687, 0, 768, 0);
  shade.addColorStop(0, '#15292e00');
  shade.addColorStop(1, '#15292e');
  a.rect(687, 0, 81, 430, shade);
  const near = a.ctx.createLinearGradient(0, 374, 0, 430);
  near.addColorStop(0, '#15292e00');
  near.addColorStop(1, '#15292e');
  a.rect(0, 374, 768, 56, near);
}
export class UpperRoomView {
  private curtain: Phaser.GameObjects.Image;
  private open?: boolean;
  private startedAt = 0;
  private from = 2;
  private moving = false;
  constructor(scene: Phaser.Scene) {
    createStaticTexture(scene, 'upper-workroom', 768, 430, (ctx) => workroom(new Painter(ctx)));
    createStaticTexture(scene, 'upper-curtain', 156, 151, (ctx) => {
      const a = new Painter(ctx);
      a.path(
        [
          [0, 0],
          [156, 0],
          [156, 147],
          [144, 151],
          [123, 147],
          [106, 151],
          [85, 148],
          [64, 150],
          [44, 146],
          [21, 151],
          [0, 147],
        ],
        '#56645b',
        '#89907a',
      );
      for (let x = 2; x < 155; x += 12) {
        a.line(x, 2, x + 2, 145, '#374c47', 4);
        a.line(x + 6, 3, x + 7, 145, '#8b928033', 3);
      }
      a.line(1, 137, 155, 137, '#a69b77', 2);
    });
    scene.add.image(0, 0, 'upper-workroom').setOrigin(0).setScale(2).setDepth(8);
    this.curtain = scene.add
      .image(UPSTAIRS.window - 156, 201, 'upper-curtain')
      .setOrigin(0)
      .setScale(2)
      .setDepth(9);
  }
  update(open: boolean, time: number, reducedMotion: boolean): void {
    const target = open ? 0.24 : 2;
    if (open !== this.open) {
      this.from = this.curtain.scaleX;
      this.startedAt = time;
      this.moving = this.open !== undefined && !reducedMotion;
      this.open = open;
      if (!this.moving) this.curtain.scaleX = target;
    }
    if (!this.moving) return;
    const progress = Math.min(1, (time - this.startedAt) / 0.65);
    this.curtain.scaleX = target + (this.from - target) * (1 - progress) ** 2;
    this.moving = progress < 1;
  }
}
