import type Phaser from 'phaser';
import type { ChapterModel } from '../core/ChapterModel.ts';
import { HOME, GRACE_MEMORY_SECONDS } from '../data/home.ts';
import { ROOMS } from '../data/rooms.ts';
import { Painter } from './Painter.ts';
import { createStaticTexture } from './StaticTexture.ts';
import { createHomeActors } from './HomeActors.ts';

/** Home-only cached modules and a few staged actors; no autonomous animation clock. */
export class FamilyHomeView {
  private model: ChapterModel;
  private thomas: Phaser.GameObjects.Sprite;
  private grace: Phaser.GameObjects.Sprite;
  private sketch: Phaser.GameObjects.Image;
  private cloth: Phaser.GameObjects.Image;
  private lid: Phaser.GameObjects.Image;
  private tool: Phaser.GameObjects.Image;
  private front: Phaser.GameObjects.Image;
  private frontOpen: boolean | undefined;
  private acting = false;
  private lastTime = -1;
  constructor(scene: Phaser.Scene, model: ChapterModel) {
    this.model = model;
    const asset = (key: string, w: number, h: number, paint: (a: Painter) => void) =>
      createStaticTexture(scene, key, w, h, (ctx) => paint(new Painter(ctx)));
    const image = (x: number, y: number, key: string, depth = 8) =>
      scene.add.image(x, y, key).setOrigin(0).setDepth(depth);
    asset('home-wall', 512, 700, (a) => {
      const g = a.ctx.createLinearGradient(0, 0, 512, 700);
      g.addColorStop(0, '#233b3d');
      g.addColorStop(0.6, '#59634f');
      g.addColorStop(1, '#344b40');
      a.rect(0, 0, 512, 700, g);
      a.rect(0, 524, 512, 176, '#3a4c3d');
      a.line(0, 523, 512, 523, '#96967a', 5);
      a.line(0, 688, 512, 688, '#88896a', 8);
      for (let x = 17; x < 512; x += 85) {
        a.rect(x, 544, 68, 124, '#314737', '#67775b');
      }
      for (let i = 0; i < 80; i++) {
        const x = (i * 97) % 510,
          y = 80 + ((i * 73) % 430);
        a.path(
          [
            [x, y],
            [x + 7, y - 4],
            [x + 19, y + 2],
            [x + 9, y + 7],
          ],
          i % 3 ? '#c4b78a08' : '#122f3215',
        );
      }
      a.rect(126, 126, 249, 292, '#203b42', '#9c9c7b');
      a.glow(253, 280, 220, '156,181,170', 0.16);
      for (let i = 0; i < 5; i++) {
        const x = 133 + i * 48,
          y = 250 + (i % 3) * 23;
        a.rect(x, y, 43, 155, '#29434a');
        a.path(
          [
            [x - 3, y],
            [x + 20, y - 29],
            [x + 46, y],
          ],
          '#213c43',
        );
      }
      a.line(250, 131, 250, 410, '#768774', 7);
      a.line(134, 275, 368, 275, '#768774', 6);
      a.rect(110, 417, 281, 12, '#9d9d7d');
      a.path(
        [
          [117, 112],
          [164, 116],
          [157, 337],
          [137, 420],
          [112, 410],
        ],
        '#586b5b',
        '#7b8d701a',
      );
      a.path(
        [
          [350, 115],
          [389, 115],
          [391, 413],
          [369, 417],
          [355, 327],
        ],
        '#56695b',
      );
      for (let x = 123; x < 160; x += 9) a.line(x, 120, x - 8, 392, '#a0af8b18', 3);
      a.line(103, 111, 400, 111, '#a6a083', 5);
      a.path(
        [
          [445, 0],
          [434, 61],
          [448, 90],
          [440, 122],
        ],
        null,
        '#263f38',
        2,
      );
    });
    asset('home-floor', 512, 160, (a) => {
      a.rect(0, 0, 512, 160, '#24372f');
      for (let row = 0; row < 5; row++)
        for (let x = -50; x < 512; x += 142) {
          const xx = x + (row % 2) * 71,
            y = row * 24;
          a.rect(xx + 1, y + 1, 139, 22, row % 2 ? '#4b5140' : '#50553f', '#243b30');
          a.line(xx + 12, y + 7, xx + 108, y + 8, '#a99d6b22');
          a.line(xx + 23, y + 15, xx + 89, y + 15, '#263d3133');
          a.ellipse(xx + 17, y + 12, 1.5, 1.5, '#a59e7055');
        }
      a.rect(0, 124, 512, 36, '#122b2d');
      a.line(0, 2, 512, 2, '#a9a07c', 3);
    });
    asset('home-door', 180, 300, (a) => {
      a.rect(0, 0, 180, 300, '#183133');
      a.rect(14, 12, 152, 288, '#53614c', '#a09d7b');
      a.rect(29, 29, 122, 102, '#233e40', '#849079');
      a.line(90, 31, 90, 129, '#788970', 5);
      a.line(31, 80, 149, 80, '#788970', 5);
      a.rect(29, 154, 122, 119, '#3e5140', '#879074');
      a.line(143, 164, 143, 187, '#c8b485', 5);
      a.line(24, 293, 159, 293, '#142d2d', 4);
      a.rect(0, 0, 180, 9, '#aaa17d');
    });
    asset('home-front-open', 180, 300, (a) => {
      a.rect(0, 0, 180, 300, '#183133');
      a.rect(14, 12, 152, 288, '#29464b', '#a09d7b');
      a.rect(64, 105, 46, 164, '#314f50');
      a.path(
        [
          [60, 105],
          [88, 82],
          [114, 105],
        ],
        '#203e45',
      );
      a.rect(119, 128, 40, 141, '#36524e');
      a.rect(71, 142, 12, 24, '#6b827244');
      a.rect(14, 265, 152, 35, '#3b5149');
      for (let x = 17; x < 165; x += 30) a.line(x, 273, x + 17, 273, '#92a58b55', 3);
      a.path(
        [
          [17, 17],
          [47, 34],
          [47, 285],
          [17, 299],
        ],
        '#58674f',
        '#a09d7b',
      );
      a.path(
        [
          [23, 46],
          [40, 56],
          [40, 133],
          [23, 128],
        ],
        '#203c3d',
        '#829075',
      );
      a.line(40, 172, 40, 191, '#c8b485', 3);
      a.rect(0, 0, 180, 9, '#aaa17d');
      a.line(165, 15, 165, 299, '#b3aa83', 3);
    });
    asset('home-kitchen', 540, 300, (a) => {
      a.rect(0, 45, 540, 255, '#2c4237');
      for (let i = 0; i < 4; i++) {
        const x = 10 + i * 132;
        a.rect(x, 99, 121, 193, '#6c7559', '#243e32');
        a.rect(x + 10, 110, 101, 166, '#57674b', '#9b9d75');
        a.line(x + 88, 170, x + 88, 194, '#c6b482', 3);
      }
      a.rect(0, 84, 540, 14, '#b0a784', '#364a38');
      a.rect(0, 100, 540, 8, '#203b32');
      a.round(305, 72, 135, 18, 7, '#748570', '#b0b298');
      a.ellipse(370, 79, 52, 6, '#263f3a');
      a.path(
        [
          [407, 72],
          [407, 35],
          [395, 22],
          [381, 25],
          [380, 44],
        ],
        null,
        '#96a68d',
        5,
      );
      a.round(56, 48, 43, 34, 4, '#8e987a', '#344f3e');
      a.ellipse(77, 46, 22, 5, '#b3b18c');
      a.line(77, 43, 77, 30, '#a5a67b', 4);
      a.line(99, 54, 113, 59, '#849575', 4);
      a.ellipse(29, 78, 19, 5, '#aba786');
      a.round(133, 54, 22, 27, 4, '#a6a888');
      a.ellipse(157, 65, 8, 9, null, '#a6a888');
      a.rect(170, 26, 94, 53, '#877f59', '#b3a071');
      for (let x = 177; x < 259; x += 17) a.line(x, 31, x + 6, 72, '#c1ad7c33', 3);
      a.line(15, 15, 280, 15, '#a1a180', 5);
      for (let x = 36; x < 250; x += 55) {
        a.line(x, 16, x, 31, '#3a4b35', 2);
        a.ellipse(x, 42, 10, 16, '#65775b', '#99a47d');
      }
      a.glow(210, 40, 200, '219,188,116', 0.12);
    });
    asset('home-places', 360, 150, (a) => {
      for (const x of [20, 290]) {
        a.line(x, 23, x, 138, '#4a4e34', 7);
        a.line(x + 36, 62, x + 42, 138, '#4a4e34', 7);
        a.line(x, 57, x + 39, 57, '#96916b', 8);
        a.line(x, 23, x + 32, 23, '#96916b', 6);
      }
      a.path(
        [
          [62, 49],
          [286, 49],
          [298, 62],
          [51, 62],
        ],
        '#9a8c60',
        '#c1af7e',
      );
      a.line(73, 64, 65, 146, '#4f5136', 9);
      a.line(278, 64, 285, 146, '#4f5136', 9);
      for (const x of [115, 230]) {
        a.ellipse(x, 48, 29, 6, '#c5bda1', '#7f8c6e');
        a.ellipse(x, 48, 20, 3, '#6b7f66');
        a.round(x + 36, 27, 14, 19, 3, '#a5ac8c');
        a.line(x - 35, 40, x - 35, 52, '#b7b69a', 2);
      }
      a.round(168, 22, 16, 26, 3, '#748774');
      a.path(
        [
          [176, 21],
          [167, 9],
          [173, 1],
          [178, 12],
          [186, 2],
          [189, 8],
          [179, 22],
        ],
        '#8c9a76',
      );
    });
    asset('home-sitting', 350, 320, (a) => {
      a.ellipse(180, 302, 150, 14, '#1c352d66');
      a.round(21, 162, 189, 111, 24, '#6a7152', '#91906b');
      a.round(8, 212, 214, 65, 15, '#545f44', '#84896a');
      a.rect(32, 270, 12, 28, '#303d2d');
      a.rect(186, 270, 12, 28, '#303d2d');
      a.round(49, 176, 58, 49, 8, '#889276', '#b2b08a55');
      a.line(50, 194, 105, 203, '#b4b48c33', 4);
      a.line(269, 295, 269, 65, '#8f9472', 6);
      a.ellipse(270, 296, 37, 7, '#394d36');
      a.path(
        [
          [237, 66],
          [249, 21],
          [291, 21],
          [305, 66],
        ],
        '#b1ab80',
        '#d0be8c',
      );
      a.ellipse(271, 66, 34, 6, '#d3bd84');
      a.glow(270, 95, 155, '224,188,111', 0.17);
      a.path(
        [
          [33, 118],
          [110, 120],
          [109, 130],
          [31, 130],
        ],
        '#817656',
      );
      a.line(44, 130, 42, 158, '#405039', 5);
      a.line(101, 130, 103, 158, '#405039', 5);
    });
    asset('home-planning', 490, 190, (a) => {
      // One loose leg, a useful planning box, and room for the memory's shared sketch.
      a.line(80, 96, 80, 177, '#6a6040', 6);
      a.line(118, 144, 125, 177, '#6a6040', 6);
      a.line(79, 141, 121, 141, '#a09268', 8);
      a.line(80, 96, 116, 96, '#a09268', 6);
      a.line(94, 149, 117, 155, '#bba778', 3);
      a.line(94, 145, 96, 153, '#3b4d34', 4);
      a.line(401, 96, 401, 178, '#6a6040', 6);
      a.line(364, 144, 357, 178, '#6a6040', 6);
      a.line(362, 141, 403, 141, '#a09268', 8);
      a.line(365, 96, 401, 96, '#a09268', 6);
      a.path(
        [
          [149, 98],
          [359, 98],
          [374, 113],
          [137, 113],
        ],
        '#9e906b',
        '#c4b28b',
      );
      a.line(157, 114, 149, 183, '#5a573a', 8);
      a.line(354, 114, 365, 183, '#5a573a', 8);
      a.round(279, 68, 55, 29, 3, '#827557', '#c1ae7e');
      a.line(282, 79, 330, 79, '#443f2f', 3);
      a.rect(302, 78, 10, 10, '#c8b787');
      a.ellipse(228, 97, 28, 4, '#233f3233');
      a.rect(163, 90, 42, 6, '#aea489');
      a.line(165, 89, 201, 89, '#d3c69e', 2);
      a.line(113, 66, 115, 83, '#819070', 2);
      cloth(a, 65, 107, 51, 28);
    });
    asset('home-stairwell', 420, 520, (a) => {
      a.rect(0, 0, 420, 520, '#243d35');
      a.rect(13, 14, 394, 506, '#2b4338', '#858d70');
      a.glow(300, 130, 230, '149,176,155', 0.11);
      for (let i = 0; i < 7; i++) {
        const x = 32 + i * 47,
          y = 478 - i * 46;
        a.rect(x, y, 46, 17, '#6d7558', '#a2a17c');
        a.rect(x, y + 17, 47, 520 - y - 17, '#41563e');
        a.line(x + 11, y - 80, x + 11, y - 4, '#7b8868', 3);
      }
      a.line(35, 398, 365, 77, '#b1a37b', 6);
      a.rect(274, 31, 100, 114, '#1c3534', '#9a9a78');
      a.text('UPSTAIRS', 52, 48, 13, '#bdb28a', 'sans-serif');
      a.line(32, 517, 385, 517, '#aaa07b', 4);
    });
    asset('home-hall', 128, 330, (a) => {
      a.rect(0, 0, 128, 330, '#405541');
      a.line(8, 0, 8, 330, '#aa9f78', 4);
      for (let y = 66; y < 275; y += 22) {
        a.line(12, y, 30 + (y % 3) * 7, y, '#cec19a', 2);
      }
      a.text('T', 36, 109, 9, '#c8bd95');
      a.text('D', 36, 175, 9, '#c8bd95');
      a.line(68, 19, 68, 130, '#8d9270', 4);
      a.line(65, 51, 108, 51, '#9a9d78', 3);
      a.path(
        [
          [66, 68],
          [55, 80],
          [68, 84],
        ],
        null,
        '#b2a980',
        3,
      );
      a.line(62, 130, 103, 130, '#526d4b', 6);
      a.rect(70, 137, 29, 80, '#6b7960');
    });
    asset('home-sketch', 110, 60, (a) => {
      a.path(
        [
          [2, 5],
          [105, 0],
          [109, 55],
          [0, 59],
        ],
        '#c5b68d',
        '#645f43',
      );
      a.path(
        [
          [12, 44],
          [26, 37],
          [37, 43],
          [52, 20],
          [76, 16],
          [98, 8],
        ],
        null,
        '#536f66',
        5,
      );
      a.path(
        [
          [15, 47],
          [30, 40],
          [41, 46],
          [55, 24],
          [78, 20],
          [99, 13],
        ],
        null,
        '#8d9977',
        2,
      );
      a.text('CANAL WALK', 10, 17, 7, '#4d6048', 'sans-serif');
    });
    asset('home-cloth', 60, 36, (a) => cloth(a, 1, 1, 58, 34));
    asset('home-box-lid', 60, 30, (a) => {
      a.rect(0, 0, 60, 30, '#9d8b60', '#cab78b');
      a.line(5, 5, 54, 25, '#695a3f', 2);
    });
    asset('home-hand-tool', 40, 18, (a) => {
      a.line(6, 9, 33, 9, '#b4b798', 5);
      a.path(
        [
          [8, 2],
          [3, 2],
          [0, 9],
          [4, 15],
          [10, 14],
        ],
        null,
        '#b4b798',
        4,
      );
      a.ellipse(32, 9, 6, 6, null, '#b4b798');
    });
    for (let x = 0; x < ROOMS.home.width; x += 512) {
      image(x, 0, 'home-wall').setCrop(0, 0, Math.min(512, ROOMS.home.width - x), 700);
      image(x, 700, 'home-floor').setCrop(0, 0, Math.min(512, ROOMS.home.width - x), 160);
    }
    this.front = image(HOME.frontX - 90, 400, 'home-door', 9);
    image(HOME.rearX - 90, 400, 'home-door', 9);
    image(HOME.heightX - 15, 365, 'home-hall', 10);
    image(405, 400, 'home-kitchen', 10);
    image(HOME.placesX - 180, 550, 'home-places', 12);
    image(925, 385, 'home-sitting', 10);
    image(1260, 520, 'home-planning', 11);
    image(1640, 180, 'home-stairwell', 9);
    scene.add
      .text(32, 367, 'MERCER STREET', { fontSize: 12, fontFamily: 'Georgia', color: '#c3b58e' })
      .setDepth(10);
    scene.add
      .text(2090, 367, 'REAR LANDING', { fontSize: 12, fontFamily: 'Georgia', color: '#c3b58e' })
      .setDepth(10);
    createHomeActors(scene);
    this.thomas = scene.add
      .sprite(HOME.thomasX, HOME.floor, 'home-thomas', 0)
      .setOrigin(0.5, 164 / 176)
      .setDepth(20)
      .setVisible(false);
    this.grace = scene.add
      .sprite(HOME.graceX, HOME.floor, 'home-grace', 0)
      .setOrigin(0.5, 164 / 176)
      .setDepth(21)
      .setVisible(false);
    this.sketch = image(1460, 600, 'home-sketch', 18).setScale(0.8, 0.28).setVisible(false);
    this.cloth = image(1372, 668, 'home-cloth', 22).setScale(0.25).setVisible(false);
    this.lid = image(1540, 589, 'home-box-lid', 17).setVisible(false);
    this.tool = image(1364, 650, 'home-hand-tool', 22).setVisible(false);
    this.update();
  }
  update(): void {
    const m = this.model,
      open = m.marks.has('frontOpen');
    if (open !== this.frontOpen) {
      this.frontOpen = open;
      this.front.setTexture(open ? 'home-front-open' : 'home-door');
    }
    const acting = m.sequence === 'grace-memory';
    if (!acting && !this.acting) return;
    this.acting = acting;
    this.thomas.setVisible(acting);
    this.grace.setVisible(acting);
    this.sketch.setVisible(acting);
    this.lid.setVisible(acting);
    this.tool.setVisible(acting);
    this.cloth.setVisible(acting && m.sequenceTime > 10);
    if (!acting) {
      this.lastTime = -1;
      return;
    }
    const t = m.sequenceTime;
    if (this.lastTime === t) return;
    this.lastTime = t;
    const alpha = Math.min(1, t / 1.2, (GRACE_MEMORY_SECONDS - t) / 1.2);
    this.thomas.setFrame(t < 14 ? 0 : t < 19 ? 1 : 2).setAlpha(alpha);
    const toward = Math.max(0, Math.min(1, (t - 10) / 2));
    const back = Math.max(0, Math.min(1, (t - 14) / 4));
    const gx = HOME.graceX - (HOME.graceX - 1390) * toward * (1 - back);
    this.grace
      .setX(gx)
      .setFlipX(t < 14 || t >= 18)
      .setFrame(
        t < 2
          ? 0
          : t < 10
            ? 1
            : t < 12
              ? Math.floor(t * 8) % 2
                ? 5
                : 0
              : t < 14
                ? 2
                : t < 18
                  ? Math.floor(t * 8) % 2
                    ? 5
                    : 0
                  : t < 20
                    ? 3
                    : 4,
      )
      .setAlpha(alpha);
    this.sketch.setPosition(1510 - Math.min(1, Math.max(0, (t - 3) / 3)) * 70, 600).setAlpha(alpha);
    this.lid.setRotation(-Math.min(1, t / 2) * 0.65).setAlpha(alpha);
    const putDown = Math.max(0, Math.min(1, (t - 17) / 2));
    this.tool
      .setPosition(1364 + putDown * 55, 650 - putDown * 25)
      .setRotation(-0.2 + putDown * 0.2)
      .setAlpha(alpha);
    this.cloth
      .setPosition(t < 13 ? gx - 25 : 1372, t < 12 ? 650 : t < 13 ? 680 : 690)
      .setAlpha(alpha);
  }
}
function cloth(a: Painter, x: number, y: number, w: number, h: number): void {
  a.path(
    [
      [x, y + 3],
      [x + w, y],
      [x + w - 3, y + h],
      [x + 2, y + h - 2],
    ],
    '#b5a576',
    '#4b5a42',
  );
  for (let i = 7; i < w; i += 9) a.line(x + i, y + 3, x + i - 3, y + h - 3, '#596c55', 2);
  a.line(x + 2, y + h * 0.45, x + w - 2, y + h * 0.45 - 2, '#d4c28f', 3);
  a.line(x + 2, y + h * 0.76, x + w - 3, y + h * 0.76 - 2, '#d4c28f', 3);
}
