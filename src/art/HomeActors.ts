import type Phaser from 'phaser';
import { Painter } from './Painter.ts';
import { drawTraveller, POSE } from './CharacterArt.ts';
import { createStaticTexture } from './StaticTexture.ts';

/** Only the six authored Grace poses and three Thomas poses used by this memory. */
export function createHomeActors(scene: Phaser.Scene): void {
  for (const [key, count] of [
    ['home-grace', 6],
    ['home-thomas', 3],
  ] as const) {
    if (scene.textures.exists(key)) continue;
    const texture = createStaticTexture(scene, key, count * 128, 176, (ctx) => {
      const a = new Painter(ctx);
      for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.translate(i * 128 + 64, 164);
        if (key === 'home-grace') drawGrace(a, i);
        else if (i < 2) drawTraveller(a, i === 0 ? POSE.land : POSE.reach);
        else {
          ctx.save();
          ctx.beginPath();
          ctx.rect(-64, -164, 128, 126);
          ctx.clip();
          ctx.translate(0, 12);
          drawTraveller(a, POSE.reach);
          ctx.restore();
          a.path(
            [
              [-7, -38],
              [15, -27],
              [21, -5],
            ],
            null,
            '#233b40',
            9,
          );
          a.path(
            [
              [3, -38],
              [30, -26],
              [35, -5],
            ],
            null,
            '#304a4b',
            9,
          );
          a.round(16, -7, 19, 7, 3, '#162e35');
          a.round(30, -7, 19, 7, 3, '#162e35');
        }
        ctx.restore();
      }
    });
    for (let i = 0; i < count; i++) texture.add(String(i), 0, i * 128, 0, 128, 176);
  }
}
function drawGrace(a: Painter, frame: number): void {
  const c = a.ctx,
    bend = frame === 2 ? 15 : 0,
    seated = frame === 4;
  c.save();
  c.translate(0, bend);
  const stride = frame === 5 ? 8 : 0;
  a.path(
    [
      [-5, -42],
      [seated ? 18 : -7 - stride, seated ? -27 : -22],
      [seated ? 24 : -7 - stride, -3],
    ],
    null,
    '#2a4141',
    8,
  );
  a.path(
    [
      [6, -42],
      [seated ? 32 : 7 + stride, seated ? -27 : -22],
      [seated ? 39 : 9 + stride, -3],
    ],
    null,
    '#354e49',
    8,
  );
  a.round(seated ? 18 : -15 - stride, -6, 19, 7, 3, '#172f35');
  a.round(seated ? 33 : 3 + stride, -6, 20, 7, 3, '#172f35');
  a.path(
    [
      [-12, -99],
      [12, -99],
      [17, -82],
      [11, -62],
      [21, -36],
      [-20, -36],
      [-12, -67],
      [-17, -85],
    ],
    '#62735f',
    '#9ca38a77',
  );
  a.path(
    [
      [-11, -94],
      [-2, -77],
      [10, -94],
      [2, -91],
      [-2, -86],
    ],
    '#89917a',
  );
  a.line(-1, -76, 1, -38, '#2a463d', 1.5);
  a.line(-15, -60, 13, -60, '#a59d79', 3);
  a.round(-5, -110, 10, 14, 3, '#c3b9a0');
  a.ellipse(1, -121, 10, 14, '#c3b9a0', '#d0ccb055');
  a.path(
    [
      [-10, -115],
      [-13, -127],
      [-7, -138],
      [4, -139],
      [13, -131],
      [11, -121],
      [5, -130],
      [-4, -127],
      [-7, -113],
      [-13, -104],
    ],
    '#293e35',
    '#6e796333',
  );
  a.path(
    [
      [9, -122],
      [15, -116],
      [10, -113],
    ],
    '#c3b9a0',
  );
  a.line(7, -121, 9, -121, '#263b34', 1.2);
  a.line(8, -110, 11, -110, '#766b55');
  a.path(
    [
      [-11, -91],
      [-18, -69],
      [-13, -48],
    ],
    null,
    '#435b4c',
    7,
  );
  a.ellipse(-13, -48, 3, 4, '#b3af91');
  const reach = frame === 1 || frame === 3 || frame === 4;
  const hand: [number, number] = frame === 2 ? [29, -35] : reach ? [40, -79] : [18, -48];
  a.path([[11, -91], [reach ? 27 : 22, frame === 2 ? -66 : -73], hand], null, '#7e8a70', 8);
  a.ellipse(hand[0], hand[1], 3.5, 4, '#c3b9a0');
  if (frame === 3) a.line(hand[0], hand[1], hand[0] + 9, hand[1] - 3, '#c3b9a0', 2);
  c.restore();
}
