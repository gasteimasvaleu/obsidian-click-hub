import * as Phaser from "phaser";
import { imageTexture, pixelRatio, sceneSize, setCssPixels } from "./createGame";

/** Common part of the adventure games: size in CSS pixels, redraw when the screen turns, and small effects. */
export abstract class BaseScene extends Phaser.Scene {
  protected w = 0;
  protected h = 0;
  /** Scale that shows a texture made by `picture` at its real size. */
  protected unit = 1;

  constructor(key: string, protected reducedMotion: boolean) {
    super({ key });
  }

  /** Draws everything from the state of the game. Runs again, on an empty scene, when the size changes. */
  protected abstract build(before: { w: number; h: number }): void;
  /** Runs once, after the first `build`. */
  protected abstract begin(): void;

  create() {
    setCssPixels(this);
    this.unit = 1 / pixelRatio();
    const dot = this.make.graphics({ x: 0, y: 0 }, false);
    dot.fillStyle(0xffffff, 1).fillCircle(8, 8, 8);
    dot.generateTexture("dot", 16, 16);
    dot.destroy();
    this.layout();
    this.scale.on("resize", this.layout, this);
    this.events.once("shutdown", () => this.scale.off("resize", this.layout, this));
    this.begin();
  }

  private layout() {
    const before = { w: this.w, h: this.h };
    const { w, h } = sceneSize(this);
    this.w = w;
    this.h = h;
    this.children.removeAll(true);
    this.build(before);
  }

  /** Makes the texture `key` in this size and shows it. Without `height`, keeps the shape of the picture. */
  protected picture(key: string, img: HTMLImageElement, width: number, height = (width * img.naturalHeight) / img.naturalWidth, alignY = 0.5) {
    imageTexture(this, key, img, width, height, alignY);
    return this.add.image(0, 0, key).setScale(this.unit);
  }

  /** Same as `picture`, by the height. */
  protected tall(key: string, img: HTMLImageElement, height: number) {
    return this.picture(key, img, (height * img.naturalWidth) / img.naturalHeight, height);
  }

  protected popup(x: number, y: number, text: string) {
    const label = this.add.text(x, y - 18, text, {
      fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "26px", fontStyle: "900", color: "#ffffff", stroke: "#5b21b6", strokeThickness: 6,
      resolution: pixelRatio(),
    }).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: label, y: y - 70, alpha: 0, duration: 650, ease: "Cubic.Out", onComplete: () => label.destroy() });
  }

  protected burst(x: number, y: number, tint: number[]) {
    if (this.reducedMotion) return;
    const particles = this.add.particles(x, y, "dot", {
      speed: { min: 50, max: 160 }, scale: { start: 0.5, end: 0 }, lifespan: 450, tint, emitting: false,
    }).setDepth(30);
    particles.explode(10);
    this.time.delayedCall(600, () => particles.destroy());
  }

  protected shake() {
    if (!this.reducedMotion) this.cameras.main.shake(180, 0.008 / pixelRatio());
  }
}
