import * as Phaser from "phaser";
import { createGame, imageTexture, pixelRatio, pointerAt, sceneSize, setCssPixels, type GameHandle } from "../core/createGame";
import { sfx } from "../core/sfx";
import { makePieces, shuffled, TAB_ROOM, tracePiece, traySlots, type PieceShape } from "./pieces";

export interface PuzzleOptions {
  image: HTMLImageElement;
  pieces: number;
  reducedMotion: boolean;
  onProgress: (placed: number) => void;
  onDone: () => void;
}

export interface PuzzleHandle extends GameHandle {
  /** Shows the finished picture over the board for a moment. */
  peek: () => void;
}

interface Piece {
  shape: PieceShape;
  sprite: Phaser.GameObjects.Image;
  placed: boolean;
  /** Where it belongs on the board. */
  target: { x: number; y: number };
  /** Where it waits in the tray. */
  slot: { x: number; y: number };
}

const GAP = 12;

class PuzzleScene extends Phaser.Scene {
  private grid: number;
  private shapes: PieceShape[];
  private order: number[];
  private placed = new Set<number>();
  private pieces: Piece[] = [];
  private held: { piece: Piece; dx: number; dy: number } | null = null;
  private board = { x: 0, y: 0, size: 0 };
  private cell = 0;
  private slotSize = 0;
  private trayScale = 1;
  private picture!: Phaser.GameObjects.Image;
  private frame!: Phaser.GameObjects.Graphics;
  private finished = false;

  constructor(private options: PuzzleOptions) {
    super({ key: "Puzzle" });
    this.grid = Math.round(Math.sqrt(options.pieces));
    this.shapes = makePieces(this.grid);
    this.order = shuffled(this.shapes.length);
  }

  create() {
    setCssPixels(this);
    this.makeSpark();
    this.build();
    this.input.on("pointerdown", this.grab, this);
    this.input.on("pointermove", this.drag, this);
    this.input.on("pointerup", this.release, this);
    this.input.on("pointerupoutside", this.release, this);
    this.scale.on("resize", this.build, this);
    this.events.once("shutdown", () => this.scale.off("resize", this.build, this));
  }

  peek() {
    if (this.finished) return;
    this.tweens.killTweensOf(this.picture);
    this.picture.setDepth(50);
    this.tweens.add({
      targets: this.picture, alpha: 1, duration: 220, yoyo: true, hold: 1500,
      onComplete: () => this.picture.setDepth(1).setAlpha(this.ghost),
    });
  }

  /** The faint picture under the pieces: more visible with fewer pieces. */
  private get ghost() {
    return this.grid <= 3 ? 0.34 : this.grid === 4 ? 0.22 : 0.12;
  }

  /** Lays everything out for the current size; also used when the screen turns. */
  private build() {
    this.held = null;
    this.children.removeAll(true);
    this.pieces = [];
    const { w, h } = sceneSize(this);
    const n = this.grid;
    const wide = w > h * 1.05;
    const size = Math.floor(wide ? Math.min(h - GAP * 2, w * 0.58) : Math.min(w - GAP * 2, h * 0.6, 640));
    this.board = wide ? { x: GAP, y: (h - size) / 2, size } : { x: (w - size) / 2, y: 6, size };
    this.cell = size / n;
    const tray = wide
      ? { x: GAP * 2 + size, y: GAP, w: w - size - GAP * 3, h: h - GAP * 2 }
      : { x: GAP, y: 6 + size + GAP, w: w - GAP * 2, h: h - size - GAP * 2 - 6 };

    const { x, y } = this.board;
    this.frame = this.add.graphics();
    this.frame.fillStyle(0xffffff, 0.92).fillRoundedRect(x - 5, y - 5, size + 10, size + 10, 16);
    imageTexture(this, "picture", this.options.image, size, size);
    this.picture = this.add.image(x, y, "picture").setOrigin(0).setDisplaySize(size, size).setAlpha(this.ghost).setDepth(1);
    const lines = this.add.graphics().setDepth(2);
    lines.lineStyle(1, 0x5b21b6, 0.16);
    for (let i = 1; i < n; i++) {
      lines.lineBetween(x + i * this.cell, y, x + i * this.cell, y + size);
      lines.lineBetween(x, y + i * this.cell, x + size, y + i * this.cell);
    }

    const slots = traySlots(this.shapes.length, tray.w, tray.h);
    this.slotSize = slots.size;
    this.trayScale = Math.min(0.92, (slots.size * 0.94) / (this.cell * (1 + TAB_ROOM * 2)));
    const left = tray.x + (tray.w - slots.cols * slots.size) / 2 + slots.size / 2;
    const top = tray.y + (tray.h - slots.rows * slots.size) / 2 + slots.size / 2;
    this.shapes.forEach((shape, i) => {
      const position = this.order.indexOf(i);
      const slot = {
        x: left + (position % slots.cols) * slots.size,
        y: top + Math.floor(position / slots.cols) * slots.size,
      };
      const target = { x: x + (shape.col + 0.5) * this.cell, y: y + (shape.row + 0.5) * this.cell };
      const placed = this.placed.has(i);
      const at = placed ? target : slot;
      const sprite = this.add.image(at.x, at.y, this.pieceTexture(i, shape)).setDepth(placed ? 5 : 10);
      this.pieces.push({ shape, sprite, placed, target, slot });
      sprite.setScale(this.unit * (placed ? 1 : this.trayScale));
    });
    if (this.finished) this.picture.setAlpha(1).setDepth(6);
  }

  /** Textures are made in real pixels; this brings them back to CSS pixels. */
  private get unit() {
    return 1 / pixelRatio();
  }

  private pieceTexture(index: number, shape: PieceShape) {
    const key = `piece-${index}`;
    if (this.textures.exists(key)) this.textures.remove(key);
    const dpr = pixelRatio();
    const cell = this.cell * dpr;
    const room = cell * TAB_ROOM;
    const side = Math.ceil(cell + room * 2);
    const texture = this.textures.createCanvas(key, side, side);
    const ctx = texture.getContext();
    const source = this.textures.get("picture").getSourceImage() as HTMLCanvasElement;
    ctx.save();
    tracePiece(ctx, shape, room, room, cell);
    ctx.shadowColor = "rgba(30, 10, 70, 0.38)";
    ctx.shadowBlur = 5 * dpr;
    ctx.shadowOffsetY = 2 * dpr;
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.clip();
    ctx.drawImage(source, room - shape.col * cell, room - shape.row * cell);
    // Light on the edge, like a piece of thick card.
    ctx.lineWidth = 3 * dpr;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.stroke();
    ctx.restore();
    ctx.lineWidth = Math.max(1, 0.8 * dpr);
    ctx.strokeStyle = "rgba(40, 15, 90, 0.35)";
    ctx.stroke();
    texture.refresh();
    return key;
  }

  private grab(pointer: Phaser.Input.Pointer) {
    if (this.held || this.finished) return;
    const p = pointerAt(pointer);
    let best: Piece | null = null;
    let bestDistance = Math.max(this.slotSize * 0.72, 30);
    for (const piece of this.pieces) {
      if (piece.placed) continue;
      const d = Phaser.Math.Distance.Between(p.x, p.y, piece.sprite.x, piece.sprite.y);
      if (d < bestDistance) {
        best = piece;
        bestDistance = d;
      }
    }
    if (!best) return;
    this.tweens.killTweensOf(best.sprite);
    // With a finger the piece floats a little above it, so the finger does not cover it.
    const lift = pointer.wasTouch ? this.cell * 0.55 : 0;
    this.held = { piece: best, dx: 0, dy: -lift };
    best.sprite.setDepth(100);
    this.tweens.add({ targets: best.sprite, scale: this.unit * 1.06, duration: 120, ease: "Back.Out" });
    sfx.play("pick");
    this.drag(pointer);
  }

  private drag(pointer: Phaser.Input.Pointer) {
    if (!this.held) return;
    const p = pointerAt(pointer);
    this.held.piece.sprite.setPosition(p.x + this.held.dx, p.y + this.held.dy);
  }

  private release() {
    const held = this.held;
    if (!held) return;
    this.held = null;
    const { piece } = held;
    const { sprite, target, slot } = piece;
    const near = Phaser.Math.Distance.Between(sprite.x, sprite.y, target.x, target.y) < this.cell * 0.42;
    if (near) {
      piece.placed = true;
      this.placed.add(this.pieces.indexOf(piece));
      sprite.setDepth(5);
      this.tweens.add({ targets: sprite, x: target.x, y: target.y, scale: this.unit, duration: 130, ease: "Quad.Out" });
      sfx.play("snap");
      this.sparkle(target.x, target.y);
      this.options.onProgress(this.placed.size);
      if (this.placed.size === this.pieces.length) this.finish();
      return;
    }
    sfx.play("drop");
    this.tweens.add({
      targets: sprite, x: slot.x, y: slot.y, scale: this.unit * this.trayScale, duration: 260, ease: "Cubic.Out",
      onComplete: () => sprite.setDepth(10),
    });
  }

  private finish() {
    this.finished = true;
    this.tweens.killTweensOf(this.picture);
    this.time.delayedCall(220, () => {
      sfx.play("win");
      this.picture.setDepth(6).setAlpha(0);
      this.tweens.add({ targets: this.picture, alpha: 1, duration: 500 });
      const { x, y, size } = this.board;
      for (let i = 0; i < 6; i++) {
        this.time.delayedCall(i * 90, () => this.sparkle(x + Math.random() * size, y + Math.random() * size));
      }
    });
    this.time.delayedCall(1700, () => this.options.onDone());
  }

  private makeSpark() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1).fillCircle(8, 8, 8);
    g.generateTexture("spark", 16, 16);
    g.destroy();
  }

  private sparkle(x: number, y: number) {
    if (this.options.reducedMotion) return;
    const burst = this.add.particles(x, y, "spark", {
      speed: { min: 60, max: 170 },
      scale: { start: 0.55, end: 0 },
      lifespan: 520,
      tint: [0xffd43b, 0xff7ac6, 0x8b5cf6, 0x38bdf8, 0x7ee787],
      emitting: false,
    }).setDepth(120);
    burst.explode(12);
    this.time.delayedCall(700, () => burst.destroy());
  }
}

export function startPuzzle(parent: HTMLElement, options: PuzzleOptions): PuzzleHandle {
  const scene = new PuzzleScene(options);
  return { ...createGame(parent, scene), peek: () => scene.peek() };
}
