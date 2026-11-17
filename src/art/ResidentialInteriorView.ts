import type Phaser from 'phaser';
import type { ChapterModel } from '../core/ChapterModel.ts';
import {
  APARTMENT_STEPS,
  APARTMENT_PARAPET,
  ROOMS,
  UTILITY_LAMP,
  UTILITY_SCREEN,
} from '../data/rooms.ts';
import { Painter } from './Painter.ts';
import { createStaticTexture } from './StaticTexture.ts';

/** Shared, immutable building modules; only the utility's four moving props update. */
export class ResidentialInteriorView {
  private readonly model: ChapterModel;
  private lamp: Phaser.GameObjects.Image | null = null;
  private beam: Phaser.GameObjects.Polygon | null = null;
  private screen: Phaser.GameObjects.Image | null = null;
  private latch: Phaser.GameObjects.Image | null = null;
  private lastX = NaN;
  private lastOn: boolean | undefined;
  private lastOpen: boolean | undefined;
  private lastSolved: boolean | undefined;
  constructor(scene: Phaser.Scene, model: ChapterModel) {
    this.model = model;
    const asset = (key: string, w: number, h: number, paint: (a: Painter) => void) =>
      createStaticTexture(scene, key, w, h, (ctx) => paint(new Painter(ctx)));
    const image = (x: number, y: number, key: string, depth = 8) =>
      scene.add.image(x, y, key).setOrigin(0).setDepth(depth);
    asset('residential-wall', 512, 700, (a) => {
      const g = a.ctx.createLinearGradient(0, 0, 0, 700);
      g.addColorStop(0, '#172d33');
      g.addColorStop(0.5, '#49564a');
      g.addColorStop(1, '#283d39');
      a.rect(0, 0, 512, 700, g);
      a.rect(0, 535, 512, 165, '#344740');
      a.line(0, 535, 512, 535, '#8d9072', 5);
      for (let x = 12; x < 512; x += 48) a.rect(x, 553, 35, 125, '#2d403b', '#516054');
      a.rect(125, 125, 254, 270, '#172f37', '#7a8170');
      a.glow(250, 245, 240, '130,163,162', 0.13);
      for (let i = 0; i < 5; i++) {
        const x = 135 + i * 48,
          y = 255 - (i % 3) * 23;
        a.rect(x, y, 40, 130, '#294047');
        a.path(
          [
            [x - 4, y],
            [x + 20, y - 24],
            [x + 44, y],
          ],
          '#243c43',
        );
      }
      a.line(252, 130, 252, 390, '#68796d', 7);
      a.line(130, 260, 374, 260, '#68796d', 6);
      a.rect(112, 395, 280, 12, '#8b8f75');
      a.rect(120, 137, 7, 255, '#10282f');
      for (let i = 0; i < 55; i++) {
        const x = (i * 73) % 510,
          y = 425 + ((i * 29) % 95);
        a.line(x, y, x + 5 + (i % 12), y - 3, '#a2a08315');
      }
      a.path(
        [
          [405, 0],
          [399, 83],
          [421, 118],
          [412, 150],
        ],
        null,
        '#142c30',
        2,
      );
      a.path(
        [
          [399, 83],
          [377, 96],
          [369, 121],
        ],
        null,
        '#273c38',
      );
      // Damp plaster, broken patches and rain trails are painted once, never particles.
      for (let i = 0; i < 90; i++) {
        const x = (i * 79) % 510,
          y = (i * 137) % 530;
        a.path(
          [
            [x, y],
            [x + 8, y - 4],
            [x + 19, y + 1],
            [x + 13, y + 5],
          ],
          i % 3 ? '#c0b48c07' : '#102d3215',
        );
      }
      for (let i = 0; i < 8; i++)
        a.line(143 + i * 29, 274, 141 + i * 29, 355 + (i % 3) * 9, '#a2bab012');
      a.path(
        [
          [6, 450],
          [38, 436],
          [67, 451],
          [59, 471],
          [16, 481],
        ],
        '#253b36',
      );
      a.line(0, 502, 90, 502, '#71816a22');
    });
    asset('residential-floor', 512, 200, (a) => {
      a.rect(0, 0, 512, 200, '#172d30');
      for (let row = 0; row < 5; row++)
        for (let col = -1; col < 7; col++) {
          const x = col * 96 + (row % 2) * 48,
            y = row * 25;
          a.rect(x + 2, y + 2, 91, 21, row % 2 ? '#2a3e39' : '#30443d');
          a.line(x + 6, y + 4, x + 70, y + 4, '#71806a28');
        }
      a.line(0, 2, 512, 2, '#a2a083', 3);
      a.glow(300, 6, 180, '199,173,111', 0.11);
      a.rect(0, 123, 512, 77, '#10262b');
    });
    asset('residential-door', 156, 265, (a) => {
      a.rect(5, 0, 146, 265, '#122b30');
      a.rect(16, 10, 124, 255, '#48564a', '#96957a');
      a.rect(27, 27, 102, 91, '#253d3b', '#677565');
      a.rect(27, 137, 102, 106, '#37493e', '#677565');
      a.line(125, 147, 125, 169, '#c2ad77', 4);
      a.rect(0, 0, 156, 9, '#8d8c72');
      a.line(18, 259, 140, 259, '#0a2229', 5);
      for (let i = 0; i < 12; i++)
        a.line(28 + i * 8, 225 + (i % 3) * 6, 32 + i * 8, 240, '#9a967633');
    });
    const width = ROOMS[model.room].width;
    for (let x = 0; x < width; x += 512) {
      image(x, 0, 'residential-wall').setCrop(0, 0, Math.min(512, width - x), 700);
      image(x, 700, 'residential-floor').setCrop(0, 0, Math.min(512, width - x), 200);
    }
    for (const door of ROOMS[model.room].doors) image(door.x - 78, 435, 'residential-door');
    if (model.room === 'apartment') {
      asset('apartment-details', 1230, 600, (a) => {
        // Domestic alcove, deliberately no document or casualty clue.
        a.rect(195, 270, 180, 330, '#162e32');
        a.rect(198, 273, 174, 5, '#8d8c70');
        a.path(
          [
            [207, 280],
            [246, 281],
            [235, 535],
            [209, 554],
          ],
          '#5b6250',
        );
        a.line(255, 481, 337, 481, '#9c9270', 7);
        a.line(264, 485, 260, 591, '#4c4c3b', 7);
        a.line(331, 485, 338, 591, '#4c4c3b', 7);
        a.ellipse(290, 475, 24, 6, '#b0aa85');
        a.ellipse(290, 475, 17, 3, '#626c56');
        a.round(321, 455, 14, 19, 3, '#92977b');
        a.ellipse(336, 463, 5, 6, null, '#92977b');
        a.line(205, 518, 242, 518, '#8d7e5c', 7);
        a.line(208, 520, 202, 590, '#605d43', 5);
        a.line(239, 520, 249, 590, '#605d43', 5);
        a.line(211, 484, 210, 516, '#8d7e5c', 5);
        a.line(211, 484, 239, 484, '#8d7e5c', 5);
        a.line(240, 483, 241, 502, '#8d7e5c', 5);
        a.line(249, 578, 263, 586, '#c3ab78', 3);
        a.text('SERVICE / GALLERY →', 360, 312, 13, '#b6ad86', 'sans-serif');
        a.line(460, 335, 460, 370, '#b4a578', 2);
        // Copper conduit physically leads from the failed landing back to service access.
        a.path(
          [
            [476, 430],
            [476, 230],
            [982, 230],
            [982, 80],
            [1130, 80],
          ],
          null,
          '#253b36',
          9,
        );
        a.path(
          [
            [476, 430],
            [476, 230],
            [982, 230],
            [982, 80],
            [1130, 80],
          ],
          null,
          '#9b8962',
          3,
        );
        a.rect(1000, 115, 230, 305, '#132d36');
        a.rect(1004, 120, 226, 295, '#314b50');
        a.glow(1175, 250, 180, '147,175,170', 0.16);
        a.path(
          [
            [1080, 395],
            [1152, 389],
            [1190, 402],
            [1210, 393],
            [1230, 401],
            [1230, 421],
            [1080, 421],
          ],
          '#898a70',
        );
        a.path(
          [
            [1210, 90],
            [1194, 160],
            [1216, 204],
            [1197, 250],
            [1227, 305],
          ],
          null,
          '#102a31',
          5,
        );
        a.line(1100, 334, 1207, 334, '#788777', 4);
        a.line(1112, 335, 1112, 390, '#788777', 3);
        a.text('OLD CONNECTING WALK', 998, 67, 12, '#afa98a', 'sans-serif');
        for (const { left, top } of APARTMENT_STEPS) {
          const y = top - 100;
          a.rect(left, y, 1230 - left, 700 - top, '#3c4b40');
          a.line(left, y, 1230, y, '#b2aa84', 4);
          a.line(left, y + 8, 1230, y + 8, '#1b3331', 2);
          a.line(left + 12, y - 13, left + 12, y - 99, '#1b3230', 5);
          a.line(left + 12, y - 99, left + 100, y - 135, '#9b9273', 5);
        }
        a.line(620, 535, 1150, 353, '#a79d77', 6);
        a.glow(485, 322, 145, '231,194,120', 0.16);
        a.round(474, 305, 20, 30, 4, '#c8b57d', '#333f32');
      });
      image(0, 100, 'apartment-details');
      // Broken upper opening is behind a solid surviving parapet, never a lethal leap.
      const p = APARTMENT_PARAPET;
      scene.add.rectangle(p.x, p.y, p.width, p.height, 0x203b3c).setDepth(9);
    } else {
      asset('utility-machines', 1000, 370, (a) => {
        for (let i = 0; i < 3; i++) {
          const x = 20 + i * 212;
          a.round(x, 145, 181, 200, 6, '#697465', '#243d39');
          a.rect(x + 8, 153, 165, 33, '#3a5049');
          a.ellipse(x + 90, 259, 65, 65, '#273f3c', '#93977b');
          a.ellipse(x + 90, 259, 51, 51, '#172f35', '#566d62');
          a.path(
            [
              [x + 53, 266],
              [x + 79, 253],
              [x + 114, 276],
              [x + 128, 251],
            ],
            null,
            '#71816b55',
            8,
          );
          for (let k = 0; k < 3; k++) a.ellipse(x + 125 + k * 16, 168, 4, 4, '#c0b78f');
          a.line(x + 10, 339, x + 169, 339, '#1c3534', 5);
        }
        a.path(
          [
            [38, 144],
            [38, 53],
            [677, 53],
            [677, 319],
          ],
          null,
          '#203b38',
          13,
        );
        a.path(
          [
            [38, 144],
            [38, 53],
            [677, 53],
            [677, 319],
          ],
          null,
          '#8c8e70',
          6,
        );
        for (let x = 70; x < 650; x += 82) a.line(x, 44, x, 63, '#354b42', 4);
        a.rect(695, 260, 130, 69, '#7b7760', '#2a413a');
        a.line(700, 280, 819, 280, '#a29875', 3);
        a.line(710, 329, 710, 350, '#455142', 5);
        a.path(
          [
            [703, 264],
            [731, 237],
            [765, 256],
            [796, 239],
            [818, 268],
          ],
          '#7e8975',
        );
        a.rect(807, 119, 135, 6, '#969072');
        for (let x = 820; x < 930; x += 32) {
          a.rect(x, 72, 23, 45, '#6d7b65');
          a.rect(x + 5, 67, 12, 5, '#b1a47c');
        }
        a.text('COMMUNAL WASH / SERVICE LIGHT', 26, 20, 14, '#b4ad8b', 'sans-serif');
        a.glow(728, 72, 190, '223,185,111', 0.12);
      });
      image(170, 340, 'utility-machines');
      asset('utility-screen', 80, 240, (a) => {
        a.rect(0, 0, 80, 240, '#343d32', '#7c8067');
        for (let x = 6; x < 80; x += 12) a.rect(x, 2, 3, 236, '#636a4f');
        a.line(0, 235, 80, 235, '#a6a17d', 5);
      });
      asset('utility-light', 100, 220, (a) => {
        a.ellipse(48, 211, 45, 7, '#0b252b');
        a.line(44, 210, 44, 77, '#8d947c', 6);
        a.line(43, 210, 13, 210, '#6b7c6a', 7);
        a.line(45, 210, 77, 210, '#6b7c6a', 7);
        a.path(
          [
            [34, 82],
            [27, 50],
            [46, 25],
            [79, 29],
            [89, 64],
            [65, 85],
          ],
          '#4f655a',
          '#a3a383',
          2,
        );
        a.line(80, 35, 88, 61, '#e0cb95', 7);
        a.round(18, 127, 20, 20, 3, '#2a453e', '#819076');
      });
      asset('utility-latch', 64, 30, (a) => {
        a.rect(0, 5, 64, 20, '#152e30');
        a.line(4, 15, 53, 15, '#bfac77', 7);
        a.ellipse(8, 15, 5, 5, '#758674');
        a.line(54, 9, 54, 25, '#cab67d', 5);
      });
      // The high release is mechanically joined to the door, with its shadow below.
      scene.add.rectangle(1511, 435, 224, 4, 0x7c8c75).setDepth(9);
      scene.add.rectangle(1621, 455, 4, 40, 0x7c8c75).setDepth(9);
      scene.add
        .text(1480, 403, 'COVERED GALLERY', {
          fontFamily: 'Georgia',
          fontSize: 14,
          color: '#c8be96',
        })
        .setDepth(9);
      scene.add.rectangle(UTILITY_SCREEN.x, 346, 96, 12, 0x858975).setDepth(9);
      this.screen = image(UTILITY_SCREEN.x - 40, 350, 'utility-screen', 16);
      scene.add.rectangle(UTILITY_SCREEN.handleX, 490, 3, 190, 0xa2a07e).setDepth(17);
      scene.add.rectangle(UTILITY_SCREEN.handleX, 587, 24, 10, 0xc1b185).setDepth(17);
      scene.add
        .text(UTILITY_SCREEN.handleX - 15, 610, 'PULL', { fontSize: 12, color: '#b9b28d' })
        .setDepth(9);
      scene.add
        .rectangle(640, 696, UTILITY_LAMP.max - UTILITY_LAMP.min + 90, 5, 0x98a082)
        .setDepth(9);
      scene.add.rectangle(UTILITY_LAMP.standX, 698, 50, 4, 0xc6b88c).setDepth(9);
      this.beam = scene.add
        .polygon(0, 0, [0, 0, 1, 0, 1, 1], 0xe1cf91, 0.09)
        .setOrigin(0)
        .setDepth(11);
      this.lamp = image(0, 480, 'utility-light', 18);
      this.latch = image(UTILITY_LAMP.target - 22, 420, 'utility-latch', 18);
      image(UTILITY_LAMP.target - 22, 648, 'utility-latch', 10)
        .setTint(0x071c25)
        .setAlpha(0.7);
      this.update();
    }
  }
  update(): void {
    if (!this.lamp || !this.beam || !this.screen || !this.latch) return;
    const m = this.model,
      l = m.chapterTwo.lamp,
      open = m.chapterTwo.screenOpen,
      solved = m.marks.has('utilityLatch');
    if (
      l.x === this.lastX &&
      l.on === this.lastOn &&
      open === this.lastOpen &&
      solved === this.lastSolved
    )
      return;
    const geometryChanged = l.x !== this.lastX || open !== this.lastOpen;
    this.lastX = l.x;
    this.lastOn = l.on;
    this.lastOpen = open;
    this.lastSolved = solved;
    this.lamp.setX(l.x - 50).setTint(l.on ? 0xffffff : 0x687b70);
    this.screen.setScale(1, open ? 0.1 : 1);
    this.latch.setAngle(solved ? -28 : 0);
    const end = open ? 1470 : UTILITY_SCREEN.x;
    this.beam.setVisible(l.on);
    if (geometryChanged) this.beam.setTo([l.x + 35, 515, end, 365, end, 700, l.x + 35, 550]);
  }
}
