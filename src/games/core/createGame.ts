import * as Phaser from "phaser";

/** What a running game gives back to its React page. */
export interface GameHandle {
  destroy: () => void;
}

/** Sharp enough on phones without wasting battery on 3x screens. */
export const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2.5);

/**
 * Starts Phaser inside `parent` and follows its size. The canvas is transparent, so the page background shows.
 * Scenes work in CSS pixels: call `setCssPixels` in `create` and read the size with `sceneSize`.
 */
export function createGame(parent: HTMLElement, scene: Phaser.Scene): GameHandle {
  const dpr = pixelRatio();
  const size = () => [Math.max(1, Math.round(parent.clientWidth * dpr)), Math.max(1, Math.round(parent.clientHeight * dpr))] as const;
  const [width, height] = size();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width,
    height,
    transparent: true,
    banner: false,
    disableContextMenu: true,
    audio: { noAudio: true },
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr },
    scene,
  });
  const observer = new ResizeObserver(() => {
    const [w, h] = size();
    if (game.scale && (w !== game.scale.width || h !== game.scale.height)) game.scale.resize(w, h);
  });
  observer.observe(parent);
  return {
    destroy: () => {
      observer.disconnect();
      game.destroy(true);
    },
  };
}

export function setCssPixels(scene: Phaser.Scene) {
  scene.cameras.main.setOrigin(0, 0).setZoom(pixelRatio());
}

export function sceneSize(scene: Phaser.Scene) {
  const dpr = pixelRatio();
  return { w: scene.scale.width / dpr, h: scene.scale.height / dpr };
}

/** Pointer position in CSS pixels. */
export function pointerAt(pointer: Phaser.Input.Pointer) {
  const dpr = pixelRatio();
  return { x: pointer.x / dpr, y: pointer.y / dpr };
}

/**
 * `alignY`: which part stays when the picture is taller than the space, from 0 (top) to 1 (bottom).
 *
 * Draws `img` once at the size it will have on screen: sharp with SVG and light with big pictures.
 */
export function imageTexture(scene: Phaser.Scene, key: string, img: HTMLImageElement, w: number, h: number, alignY = 0.5) {
  const dpr = pixelRatio();
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const texture = scene.textures.createCanvas(key, Math.ceil(w * dpr), Math.ceil(h * dpr));
  const ctx = texture.getContext();
  ctx.imageSmoothingQuality = "high";
  // Same as CSS object-fit: cover.
  const scale = Math.max(texture.width / img.naturalWidth, texture.height / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, (texture.width - dw) / 2, (texture.height - dh) * alignY, dw, dh);
  texture.refresh();
}
