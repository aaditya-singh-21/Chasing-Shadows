import type Phaser from 'phaser';

/** Upload immutable artwork once, without CanvasTexture's unused CPU ImageData copy. */
export function createStaticTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
): Phaser.Textures.Texture {
  if (scene.textures.exists(key)) return scene.textures.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error(`Could not paint ${key}.`);
  paint(context);
  return uploadStaticCanvas(scene, key, canvas);
}

/** TextureManager.create accepts canvas sources without allocating CanvasTexture readback data. */
export function uploadStaticCanvas(
  scene: Phaser.Scene,
  key: string,
  canvas: HTMLCanvasElement,
): Phaser.Textures.Texture {
  const texture = scene.textures.create(key, canvas);
  if (!texture) throw new Error(`Could not upload ${key}.`);
  texture.add('__BASE', 0, 0, 0, canvas.width, canvas.height);
  return texture;
}
