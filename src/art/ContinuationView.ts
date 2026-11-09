import Phaser from 'phaser';
import type { ChapterModel } from '../core/ChapterModel.ts';
import { BLANKET_FRAMES, BLANKET_OFFSET, createBlanketTexture } from './BlanketArt.ts';
import { POSE } from './CharacterArt.ts';
import { FAREWELL_SECONDS } from '../core/ChapterTwo.ts';
import { createLaneArt } from './LaneArt.ts';

/** Disposable room illustration; no gameplay clocks or progression live here. */
export class ContinuationView {
  private blanket: Phaser.GameObjects.Sprite | null = null;
  private thomas: Phaser.GameObjects.Sprite | null = null;
  private approachX: number | null = null;
  private readonly model: ChapterModel;
  constructor(scene: Phaser.Scene, model: ChapterModel) {
    this.model = model;
    if (model.room === 'shelter-rest') {
      createBlanketTexture(scene);
      this.blanket = scene.add
        .sprite(830 + BLANKET_OFFSET.x, 535 + BLANKET_OFFSET.y, 'daniel-blanket', 0)
        .setOrigin(0)
        .setDepth(20)
        .setVisible(false);
      this.thomas = scene.add
        .sprite(800, 700, 'traveller', POSE.land)
        .setOrigin(0.5, 164 / 176)
        .setDepth(18)
        .setVisible(false);
    }
    if (model.room === 'residential-lane') createLaneArt(scene);
  }
  update(): void {
    if (!this.blanket) return;
    const m = this.model;
    const progress = m.marks.has('farewell')
      ? 1
      : m.sequence === 'farewell'
        ? Math.min(1, m.sequenceTime / FAREWELL_SECONDS)
        : 0;
    this.blanket
      .setVisible(m.marks.has('chapterTwoStarted'))
      .setFrame(Math.round(progress * (BLANKET_FRAMES - 1)));
    const acting = m.sequence === 'farewell';
    this.thomas?.setVisible(acting);
    if (acting && this.thomas) {
      this.approachX ??= m.player.x;
      const pull = Math.max(0, Math.min(1, (progress - 0.16) / 0.48));
      const reachX = 840 + pull * 225;
      const approach = Math.min(1, progress / 0.16);
      const withdraw = Math.max(0, Math.min(1, (progress - 0.86) / 0.14));
      const x = this.approachX + (reachX - this.approachX) * approach;
      this.thomas
        .setPosition(x + (this.approachX - x) * withdraw, 700)
        .setFlipX(false)
        .setAngle(progress > 0.12 && progress < 0.85 ? 8 : 0)
        .setFrame(progress < 0.16 ? POSE.land : progress < 0.86 ? POSE.reach : POSE.look);
    } else this.approachX = null;
  }
}
