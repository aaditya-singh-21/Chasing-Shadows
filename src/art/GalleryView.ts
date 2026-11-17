import type Phaser from 'phaser';
import type { ChapterModel } from '../core/ChapterModel.ts';
import { GALLERY, GALLERY_OBSTACLES, ROOMS } from '../data/rooms.ts';
import { Painter } from './Painter.ts';
import { createStaticTexture } from './StaticTexture.ts';

/** Fixed cached modules and a bounded collapse front, driven solely by the model clock. */
export class GalleryView {
  private roofs: Phaser.GameObjects.Image[] = [];
  private rubble: Phaser.GameObjects.Image[] = [];
  private dust: Phaser.GameObjects.Image | null = null;
  private stairs: Phaser.GameObjects.Image;
  private model: ChapterModel;
  private lastTime = NaN;
  private settled = false;
  private lowered: boolean | undefined;
  constructor(scene: Phaser.Scene, model: ChapterModel) {
    this.model = model;
    const asset = (key: string, w: number, h: number, paint: (a: Painter) => void) =>
      createStaticTexture(scene, key, w, h, (ctx) => paint(new Painter(ctx)));
    const image = (x: number, y: number, key: string, depth = 8) =>
      scene.add.image(x, y, key).setOrigin(0).setDepth(depth);
    asset('gallery-stair', 120, 240, (a) => {
      a.line(20, 5, 20, 233, '#172f32', 12);
      a.line(100, 5, 100, 233, '#172f32', 12);
      a.line(20, 5, 20, 233, '#81917a', 5);
      a.line(100, 5, 100, 233, '#81917a', 5);
      for (let y = 17; y < 234; y += 27) {
        a.path(
          [
            [14, y],
            [105, y],
            [111, y + 9],
            [11, y + 9],
          ],
          '#a1a184',
          '#314c42',
        );
        a.line(27, y + 9, 27, y + 26, '#1c3635', 3);
        a.line(94, y + 9, 94, y + 26, '#1c3635', 3);
      }
      a.ellipse(20, 8, 7, 7, '#a8a583', '#263f38');
      a.ellipse(100, 8, 7, 7, '#a8a583', '#263f38');
    });
    if (model.room === 'courtyard') {
      this.stairs = image(1120, 460, 'gallery-stair', 9).setOrigin(0.5, 0);
      this.update();
      return;
    }
    asset('gallery-distance', 512, 900, (a) => {
      const g = a.ctx.createLinearGradient(0, 0, 0, 700);
      g.addColorStop(0, '#112a35');
      g.addColorStop(0.7, '#58675c');
      g.addColorStop(1, '#233e3e');
      a.rect(0, 0, 512, 900, g);
      for (let i = 0; i < 4; i++) {
        const x = i * 142 - 20,
          y = 185 + (i % 3) * 31;
        a.rect(x, y, 127, 480, '#2c4549');
        a.path(
          [
            [x - 8, y],
            [x + 56, y - 49],
            [x + 136, y],
          ],
          '#213c43',
        );
        a.rect(x + 28, y - 47, 16, 36, '#32494a');
        for (let yy = y + 45; yy < 600; yy += 74)
          for (let xx = x + 16; xx < x + 113; xx += 39) a.rect(xx, yy, 21, 39, '#68796b20');
      }
      a.glow(280, 430, 300, '161,184,166', 0.14);
      a.rect(0, 552, 512, 148, '#3a5149');
      for (let row = 0; row < 5; row++)
        for (let x = -40; x < 512; x += 83)
          a.rect(x + (row % 2) * 41, 554 + row * 29, 78, 26, '#3d534821', '#99a08020');
      a.line(0, 551, 512, 551, '#87947b', 5);
      for (let i = 0; i < 45; i++) {
        const x = (i * 137) % 512,
          y = 570 + ((i * 29) % 115);
        a.line(x, y, x + 11, y + 5, '#182f3325');
      }
      a.rect(0, 696, 512, 204, '#112b31');
    });
    asset('gallery-floor', 512, 160, (a) => {
      a.rect(0, 0, 512, 160, '#1a3235');
      for (let row = 0; row < 4; row++)
        for (let x = -70; x < 512; x += 104) {
          const xx = x + (row % 2) * 52,
            yy = row * 27;
          a.path(
            [
              [xx + 2, yy + 2],
              [xx + 98, yy],
              [xx + 101, yy + 24],
              [xx + 4, yy + 25],
            ],
            '#40544a',
            '#203d3a',
          );
          a.line(xx + 8, yy + 4, xx + 83, yy + 4, '#94a08733');
        }
      a.line(0, 2, 512, 2, '#a4a588', 4);
      a.ellipse(280, 17, 121, 7, '#9cac8a14');
      a.line(232, 13, 323, 13, '#a4b59b28');
      a.rect(0, 116, 512, 44, '#0e282e');
    });
    asset('gallery-roof', 320, 360, (a) => {
      a.path(
        [
          [0, 7],
          [320, 7],
          [320, 105],
          [0, 138],
        ],
        '#354b44',
        '#71816a',
      );
      for (let x = 0; x < 320; x += 34) {
        a.line(x, 12, x, 113, '#1c3738', 3);
        a.line(x + 4, 12, x + 4, 112, '#7d887033');
      }
      a.rect(0, 115, 320, 21, '#1a3436');
      a.line(0, 116, 320, 116, '#9c9b79', 4);
      a.path(
        [
          [16, 135],
          [114, 135],
          [16, 243],
        ],
        null,
        '#172f33',
        13,
      );
      a.path(
        [
          [16, 135],
          [114, 135],
          [16, 243],
        ],
        null,
        '#72836c',
        3,
      );
      a.rect(7, 136, 14, 224, '#2c4641');
      a.line(9, 139, 9, 358, '#859079', 2);
      a.path(
        [
          [171, 10],
          [165, 47],
          [183, 74],
          [174, 109],
          [192, 128],
        ],
        null,
        '#122e33',
        4,
      );
      a.path(
        [
          [183, 74],
          [203, 69],
          [215, 81],
        ],
        null,
        '#142f34',
        2,
      );
      a.line(0, 151, 320, 151, '#334c43', 3);
      a.line(245, 151, 244, 195, '#354d42', 3);
      a.line(244, 195, 260, 207, '#7f8d71', 2);
      for (let i = 0; i < 22; i++) a.rect((i * 83) % 316, 15 + ((i * 41) % 95), 4, 2, '#bac2a125');
    });
    asset('gallery-rubble', 320, 66, (a) => {
      for (let i = 0; i < 18; i++) {
        const x = i * 19,
          y = 30 + (i % 3) * 8;
        a.path(
          [
            [x, y + 18],
            [x + 11, y - 10],
            [x + 36, y - 3],
            [x + 44, y + 19],
          ],
          i % 2 ? '#4c5b4c' : '#6c725b',
          '#273f3a',
        );
        a.line(x + 10, y - 5, x + 28, y, '#a9a17b55');
      }
      a.path(
        [
          [6, 44],
          [310, 27],
          [315, 37],
          [13, 57],
        ],
        '#354e43',
        '#7a8b6f',
      );
    });
    asset('gallery-front', 180, 520, (a) => {
      const g = a.ctx.createLinearGradient(0, 0, 180, 0);
      g.addColorStop(0, '#102a31ee');
      g.addColorStop(0.75, '#495747dc');
      g.addColorStop(1, '#aeb18a00');
      a.rect(0, 0, 180, 520, g);
      for (let i = 0; i < 20; i++) {
        const x = 30 + ((i * 37) % 118),
          y = (i * 73) % 480;
        a.path(
          [
            [x, y],
            [x + 16, y - 13],
            [x + 34, y + 3],
            [x + 20, y + 26],
          ],
          i % 2 ? '#66715a' : '#344d43',
          '#8b947133',
        );
        a.line(x + 30, y + 25, x + 34, y + 43, '#b7b99b55', 2);
      }
      a.line(139, 17, 139, 492, '#c0bb8b66', 2);
    });
    asset('gallery-landing', 1040, 700, (a) => {
      a.rect(0, 0, 1040, 700, '#344c45');
      for (let y = 5; y < 700; y += 38)
        for (let x = -40; x < 1040; x += 110)
          a.rect(x + (y % 76 ? 55 : 0), y, 106, 34, '#51614d33', '#122e3022');
      a.rect(45, 216, 205, 484, '#1d3738');
      a.path(
        [
          [40, 286],
          [40, 209],
          [67, 159],
          [223, 159],
          [255, 210],
          [255, 286],
        ],
        '#879079',
        '#233d36',
      );
      a.rect(60, 232, 179, 468, '#132e33');
      a.rect(65, 245, 168, 455, '#203d3b');
      a.glow(148, 395, 200, '214,188,128', 0.13);
      // A household landing, rather than another industrial passage.
      a.line(480, 330, 716, 347, '#283f38', 2);
      a.path(
        [
          [523, 333],
          [558, 335],
          [553, 425],
          [516, 418],
        ],
        '#6c7862',
        '#9ba18533',
      );
      a.path(
        [
          [605, 341],
          [642, 343],
          [650, 402],
          [612, 405],
        ],
        '#6c6d53',
        '#a19c7133',
      );
      for (let x = 527; x < 554; x += 8) a.line(x, 339, x - 5, 413, '#a6ad8b22', 3);
      a.line(521, 329, 520, 342, '#b3aa7c', 3);
      a.line(640, 339, 640, 351, '#b3aa7c', 3);
      a.ellipse(684, 685, 52, 8, '#172f3266');
      a.path(
        [
          [652, 631],
          [710, 631],
          [701, 682],
          [662, 682],
        ],
        '#696e51',
        '#2a433a',
      );
      a.ellipse(681, 631, 30, 7, '#949174', '#384c3c');
      a.line(683, 631, 680, 566, '#2e493d', 3);
      a.path(
        [
          [680, 586],
          [659, 570],
          [651, 552],
        ],
        null,
        '#8a8d65',
        2,
      );
      a.path(
        [
          [680, 599],
          [701, 581],
          [707, 557],
        ],
        null,
        '#858763',
        2,
      );
      a.path(
        [
          [681, 578],
          [685, 553],
          [677, 537],
        ],
        null,
        '#8a8d65',
        2,
      );
      a.rect(4, 306, 25, 394, '#718067');
      a.rect(260, 306, 25, 394, '#718067');
      a.line(6, 306, 6, 697, '#a5a587', 3);
      a.rect(25, 305, 238, 17, '#9b9c7b');
      a.text('STONE ALCOVE', 148, 360, 13, '#c5bc93', 'sans-serif', 'center');
      a.text('No. 14', 830, 346, 29, '#d1c7a0', 'Georgia', 'center');
      a.rect(750, 387, 160, 313, '#102b31', '#949b7d');
      a.rect(766, 404, 128, 296, '#4c5c4c', '#717d64');
      a.rect(777, 417, 106, 97, '#1f3b3d', '#8e9678');
      a.line(869, 558, 869, 583, '#c8b482', 5);
      a.rect(777, 544, 105, 126, '#3b5144', '#7c866c');
      a.path(
        [
          [297, 190],
          [328, 271],
          [314, 353],
          [347, 436],
          [325, 498],
          [348, 584],
          [332, 700],
        ],
        null,
        '#132f34',
        7,
      );
      a.path(
        [
          [314, 353],
          [282, 373],
          [269, 400],
        ],
        null,
        '#182f32',
        3,
      );
      a.line(300, 690, 511, 690, '#a4a181', 4);
      for (let x = 310; x < 510; x += 39) a.line(x, 690, x, 591, '#415c4c', 6);
      a.line(300, 590, 511, 590, '#9e9e7d', 6);
      a.text('COURTYARD ↓', 454, 563, 12, '#b8b58c', 'sans-serif', 'center');
      a.path(
        [
          [20, 80],
          [65, 40],
          [123, 58],
          [178, 36],
          [240, 55],
          [286, 25],
          [345, 65],
          [740, 65],
        ],
        null,
        '#8c977b',
        5,
      );
    });
    asset('gallery-catch', 230, 140, (a) => {
      a.rect(0, 0, 230, 140, '#59674f', '#293f36');
      a.path(
        [
          [113, 0],
          [105, 36],
          [132, 63],
          [109, 96],
          [123, 140],
        ],
        null,
        '#102c32',
        9,
      );
      a.path(
        [
          [105, 36],
          [77, 46],
          [58, 66],
        ],
        null,
        '#1f3734',
        3,
      );
      a.path(
        [
          [132, 63],
          [155, 72],
          [175, 110],
        ],
        null,
        '#1f3734',
        3,
      );
      // Broken original mounting, crossed by a later bolted bracket on both sides.
      a.path(
        [
          [50, 33],
          [106, 33],
          [101, 59],
          [114, 69],
          [105, 91],
          [50, 91],
        ],
        '#83876d',
        '#213b35',
      );
      a.path(
        [
          [126, 33],
          [180, 33],
          [180, 91],
          [129, 91],
          [136, 69],
          [118, 57],
        ],
        '#858a6f',
        '#213b35',
      );
      a.path(
        [
          [75, 70],
          [157, 45],
          [174, 60],
          [85, 90],
        ],
        '#273e39',
        '#b7b18a',
        3,
      );
      a.ellipse(83, 78, 7, 7, '#c0b68e', '#1e3833');
      a.ellipse(160, 55, 7, 7, '#c0b68e', '#1e3833');
      a.path(
        [
          [112, 87],
          [137, 78],
          [149, 123],
          [128, 134],
          [116, 116],
        ],
        '#b5a576',
        '#4b5a42',
      );
      for (let i = 0; i < 5; i++) a.line(118 + i * 4, 87, 132 + i * 3, 126, '#596c55', 2);
      a.line(115, 105, 144, 96, '#d4c28f', 3);
      a.line(120, 119, 148, 110, '#d4c28f', 3);
      a.line(166, 64, 183, 107, '#d2c397', 4);
      a.line(180, 105, 202, 105, '#b8ad82', 6);
      a.text('BRACED CATCH', 7, 16, 9, '#d0c6a1', 'sans-serif');
    });
    asset('gallery-beam', 120, 52, (a) => {
      a.path(
        [
          [0, 15],
          [108, 1],
          [120, 38],
          [7, 51],
        ],
        '#575e46',
        '#a29a70',
        2,
      );
      a.line(14, 23, 105, 12, '#85866a', 3);
      a.line(10, 39, 113, 28, '#273e35', 3);
      for (let x = 23; x < 100; x += 31) a.ellipse(x, 28, 3, 3, '#233d36');
    });
    const width = ROOMS.gallery.width;
    for (let x = 0; x < width; x += 512) {
      image(x, 0, 'gallery-distance').setCrop(0, 0, Math.min(512, width - x), 900);
      image(x, 700, 'gallery-floor').setCrop(0, 0, Math.min(512, width - x), 160);
    }
    for (let x = 0; x < GALLERY.stopX; x += 320) {
      this.roofs.push(
        image(x, 190, 'gallery-roof', 10).setCrop(0, 0, Math.min(320, GALLERY.stopX - x), 360),
      );
      this.rubble.push(
        image(x, 640, 'gallery-rubble', 12).setCrop(0, 0, Math.min(320, GALLERY.stopX - x), 66),
      );
    }
    image(GALLERY.stopX, 0, 'gallery-landing', 13);
    image(GALLERY.catchX - 115, 535, 'gallery-catch', 18);
    this.stairs = image(GALLERY.stairsX, 680, 'gallery-stair', 17).setOrigin(0.5, 0);
    this.dust = image(0, 180, 'gallery-front', 21).setOrigin(0.84, 0);
    for (const o of GALLERY_OBSTACLES)
      image(o.x - o.width / 2, 700 - o.height, 'gallery-beam', 17).setDisplaySize(
        o.width,
        o.height,
      );
    scene.add
      .text(56, 427, 'UTILITY ←', { fontFamily: 'Georgia', fontSize: 14, color: '#ccc19b' })
      .setDepth(14);
    scene.add.rectangle(100, 592, 102, 216, 0x28443d).setDepth(13).setStrokeStyle(3, 0x89957c);
    scene.add
      .text(350, 442, 'DAMAGED CANOPY\nSTONE DOORWAY →', {
        fontFamily: 'Georgia',
        fontSize: 14,
        color: '#c4bd93',
      })
      .setDepth(14);
    this.update();
  }
  update(): void {
    const m = this.model,
      lower = m.marks.has('stairsLowered');
    if (lower !== this.lowered) {
      this.lowered = lower;
      if (m.room === 'courtyard') this.stairs.setVisible(lower);
      else this.stairs.setRotation(lower ? -0.6 : Math.PI);
    }
    if (!this.dust || this.lastTime === m.time) return;
    const done = m.marks.has('galleryEscaped'),
      active = m.hazardTime >= 0;
    if ((done && this.settled) || (!active && !done && Number.isFinite(this.lastTime))) return;
    this.lastTime = m.time;
    this.settled = done;
    const front = m.chapterTwo.galleryFront;
    this.dust.setVisible(active && m.hazardTime > GALLERY.warningSeconds).setX(front);
    for (let i = 0; i < this.roofs.length; i++) {
      const roof = this.roofs[i]!,
        debris = this.rubble[i]!;
      const fall = done
        ? 1
        : active && m.hazardTime > GALLERY.warningSeconds
          ? Math.max(0, Math.min(1, (front - i * 320) / Math.min(160, GALLERY.stopX - i * 320)))
          : 0;
      roof
        .setVisible(fall < 1)
        .setY(190 + fall * 270)
        .setAlpha(1 - fall * 0.65);
      if (!m.reducedMotion && active && fall === 0) roof.setAngle(Math.sin(m.time * 11 + i) * 0.16);
      else roof.setAngle(fall * 5);
      debris.setVisible(fall > 0).setAlpha(fall);
    }
  }
}
