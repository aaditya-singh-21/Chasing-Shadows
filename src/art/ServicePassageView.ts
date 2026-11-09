import Phaser from 'phaser';
import type { ChapterModel } from '../core/ChapterModel.ts';
import { TROLLEY } from '../data/rooms.ts';
import { createServicePassageArt } from './ServicePassageArt.ts';

/** Only these small actors move; all tunnel/track detail is painted once. */
export class ServicePassageView {
  readonly trolley: Phaser.GameObjects.Container;
  private wheels: Phaser.GameObjects.Image[];
  private warning: Phaser.GameObjects.Arc;
  private lastX = NaN;
  constructor(scene: Phaser.Scene) {
    createServicePassageArt(scene);
    this.wheels = [-90, 90].map((x) => scene.add.image(x, -22, 'service-wheel'));
    const body = scene.add.image(0, 0, 'service-trolley').setOrigin(0.5, 1);
    this.trolley = scene.add
      .container(TROLLEY.startX, TROLLEY.railY, [...this.wheels, body])
      .setDepth(18);
    this.warning = scene.add.circle(TROLLEY.triggerX + 42, 525, 5, 0xdbc383).setDepth(12);
  }
  update(model: ChapterModel): void {
    const x = model.trolleyX;
    if (x !== this.lastX) {
      const rolling = Number.isFinite(this.lastX) && x !== TROLLEY.stopX;
      const jolt = rolling && !model.reducedMotion;
      this.trolley.setPosition(x, TROLLEY.railY - (jolt ? Math.abs(Math.sin(x / 37)) * 1.5 : 0));
      this.trolley.setAngle(jolt ? Math.sin(x / 53) * 0.3 : 0);
      for (const wheel of this.wheels) wheel.setRotation((x - TROLLEY.startX) / 22);
      this.lastX = x;
    }
    const warning = model.hazardTime >= 0 && model.hazardTime < TROLLEY.warningSeconds;
    this.warning.setAlpha(warning ? (Math.floor(model.hazardTime * 5) % 2 ? 1 : 0.25) : 0.25);
  }
}
