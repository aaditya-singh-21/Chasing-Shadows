import type Phaser from 'phaser';
import { uploadStaticCanvas } from './StaticTexture.ts';

export const BLANKET_FRAMES = 40;
// Crop transparent padding without reducing artwork resolution or animation frames.
export const BLANKET_OFFSET = { x: 16, y: 48 } as const;
const WIDTH = 288,
  HEIGHT = 128,
  COLUMNS = 8;

/** Small, pre-painted cloth frames; Canvas is never repainted during gameplay. */
export function createBlanketTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('daniel-blanket')) return;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * COLUMNS;
  canvas.height = HEIGHT * Math.ceil(BLANKET_FRAMES / COLUMNS);
  const c = canvas.getContext('2d');
  if (!c) throw new Error('Blanket illustration requires Canvas 2D.');
  for (let frame = 0; frame < BLANKET_FRAMES; frame++) {
    c.save();
    c.translate(
      (frame % COLUMNS) * WIDTH - BLANKET_OFFSET.x,
      Math.floor(frame / COLUMNS) * HEIGHT - BLANKET_OFFSET.y,
    );
    paintCloth(c, frame / (BLANKET_FRAMES - 1));
    c.restore();
  }
  const texture = uploadStaticCanvas(scene, 'daniel-blanket', canvas);
  if (!texture) throw new Error('Could not paint the blanket.');
  scene.textures.addSpriteSheet('daniel-blanket', texture, {
    frameWidth: WIDTH,
    frameHeight: HEIGHT,
  });
}

function smooth(value: number): number {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function paintCloth(c: CanvasRenderingContext2D, time: number): void {
  const pull = smooth((time - 0.16) / 0.48);
  const settle = smooth((time - 0.64) / 0.22);
  const edge = 54 + pull * 231;
  const lift = Math.sin(pull * Math.PI) * 35;
  // Feet, knees, torso and head beneath the fabric define its resting outline.
  const profile = (x: number) =>
    111 - 21 * Math.exp(-(((x - 152) / 48) ** 2)) - 28 * Math.exp(-(((x - 243) / 27) ** 2));
  const upper = (x: number) => profile(x) - 5 - lift * ((x - 24) / (edge - 24));
  const lower = (x: number) => 137 + (24 + 6 * Math.sin(x / 26)) * pull * (0.4 + 0.6 * settle);
  c.beginPath();
  c.moveTo(24, upper(24));
  for (let x = 28; x < edge; x += 4) c.lineTo(x, upper(x));
  c.quadraticCurveTo(edge + 6, upper(edge) + 9, edge - 2, lower(edge) - 6);
  for (let x = edge - 6; x > 24; x -= 4) c.lineTo(x, lower(x));
  c.quadraticCurveTo(17, 129, 24, upper(24));
  c.closePath();
  const shade = c.createLinearGradient(0, 75, 0, 170);
  shade.addColorStop(0, '#a4aa8f');
  shade.addColorStop(0.4, '#838e77');
  shade.addColorStop(0.64, '#697765');
  shade.addColorStop(1, '#42594f');
  c.fillStyle = shade;
  c.fill();
  c.save();
  c.clip();
  // Broad folds change angle as the raised cloth slackens and falls over the cot edge.
  c.lineCap = 'round';
  for (const x of [40, 69, 105, 143, 179, 213, 251, 278]) {
    c.beginPath();
    c.moveTo(x - 8, upper(x) + 3);
    c.bezierCurveTo(x + 7, 118 - lift * 0.3, x - 14 + settle * 10, 136, x - 5, 174);
    c.strokeStyle = '#304b4355';
    c.lineWidth = 5;
    c.stroke();
    c.strokeStyle = '#ccd0ab44';
    c.lineWidth = 1.2;
    c.stroke();
  }
  c.beginPath();
  for (let x = 22; x < edge; x += 3) {
    if (x === 22) c.moveTo(x, lower(x) - 5);
    else c.lineTo(x, lower(x) - 5);
  }
  c.strokeStyle = '#c3c5a077';
  c.lineWidth = 1;
  c.stroke();
  c.restore();
  // The turned-over leading hem is a moving edge of cloth, not a solid fill boundary.
  if (settle < 1) {
    c.beginPath();
    c.moveTo(edge - 8, upper(edge) + 3);
    c.quadraticCurveTo(edge + 3, upper(edge) - 4, edge + 3, upper(edge) + 9);
    c.strokeStyle = '#c2c6a1';
    c.lineWidth = 3;
    c.stroke();
  }
}
