import * as Phaser from "phaser";
import { BaseScene } from "../core/BaseScene";
import { createGame, pointerAt, type GameHandle } from "../core/createGame";
import { sfx } from "../core/sfx";
import type { Art } from "../core/art";
import { catchItem, DAYS, nextKind, newRun, type FallingKind, type Run } from "./rules";

export const ART = ["fundo", "nuvem", "cesto", "cesto-frente", "mana", "orvalho", "estragado"] as const;

export interface ManaOptions {
  /** `cesto-frente` is only the front of the basket, drawn over the manna that is inside it. */
  art: Art<(typeof ART)[number]>;
  reducedMotion: boolean;
  /** Called after every catch and when a day starts. */
  onChange: (run: Run) => void;
  onEnd: (run: Run) => void;
}

interface Falling {
  sprite: Phaser.GameObjects.Image;
  kind: FallingKind;
  sway: number;
  phase: number;
}

const DAY_PAUSE = 1.5;

class ManaScene extends BaseScene {
  private run: Run = newRun();
  private falling: Falling[] = [];
  private basket!: Phaser.GameObjects.Container;
  private heap: Phaser.GameObjects.Image[] = [];
  private clouds: Phaser.GameObjects.Image[] = [];
  private basketW = 120;
  private item = 46;
  private targetX = 0;
  private wait = DAY_PAUSE;
  private lastX = 0;
  private keys?: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor(private options: ManaOptions) {
    super("Mana", options.reducedMotion);
  }

  protected begin() {
    this.targetX = this.lastX = this.w / 2;
    const follow = (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown || !pointer.wasTouch) this.targetX = pointerAt(pointer).x;
    };
    this.input.on("pointerdown", follow);
    this.input.on("pointermove", follow);
    this.keys = this.input.keyboard?.createCursorKeys();
    this.options.onChange(this.run);
  }

  protected build(before: { w: number }) {
    const { w, h, unit } = this;
    this.falling = [];
    this.basketW = Phaser.Math.Clamp(w * 0.34, 112, 190);
    this.item = Phaser.Math.Clamp(w * 0.142, 46, 76);
    const { art } = this.options;

    this.picture("fundo", art.fundo, w, h).setOrigin(0);
    this.clouds = [0.2, 0.72].map((at, i) => this.picture(`nuvem${i}`, art.nuvem, w * (i ? 0.3 : 0.42)).setPosition(w * at, h * (0.1 + i * 0.09)).setAlpha(0.9));
    // Off-screen copies: only their textures are used, by the falling items and by the heap.
    for (const kind of ["mana", "orvalho", "estragado"] as const) this.picture(kind, art[kind], this.item).setVisible(false);

    const back = this.picture("cesto", art.cesto, this.basketW).setOrigin(0.5, 1);
    const front = this.picture("cesto-frente", art["cesto-frente"], this.basketW).setOrigin(0.5, 1);
    const basketH = back.displayHeight;
    this.heap = Array.from({ length: 9 }, (_, i) => {
      const row = i < 5 ? 0 : i < 8 ? 1 : 2;
      const inRow = [5, 3, 1][row];
      const index = i - [0, 5, 8][row];
      const x = (index - (inRow - 1) / 2) * this.basketW * 0.14;
      return this.add.image(x, -basketH * (0.62 + row * 0.15), "mana").setScale(unit * 0.66).setAngle((i * 47) % 60 - 30).setVisible(false);
    });
    this.basket = this.add.container(before.w ? (this.targetX * w) / before.w : w / 2, h - Math.max(34, h * 0.06), [back, ...[...this.heap].reverse(), front]).setDepth(20);
    this.basket.setData("height", basketH);
    this.targetX = this.basket.x;
    this.fillHeap();
  }

  update(_time: number, ms: number) {
    // After a pause (app in the background) one long frame must not skip the game ahead.
    const dt = Math.min(ms / 1000, 0.05);
    for (const [i, cloud] of this.clouds.entries()) {
      cloud.x += dt * (6 + i * 4);
      if (cloud.x - cloud.displayWidth / 2 > this.w) cloud.x = -cloud.displayWidth / 2;
    }
    if (this.keys?.left.isDown) this.targetX = this.basket.x - 90;
    if (this.keys?.right.isDown) this.targetX = this.basket.x + 90;
    const half = this.basketW / 2;
    this.targetX = Phaser.Math.Clamp(this.targetX, half * 0.8, this.w - half * 0.8);
    this.basket.x += (this.targetX - this.basket.x) * Math.min(1, dt * 16);
    this.basket.setAngle(Phaser.Math.Clamp((this.basket.x - this.lastX) * 0.9, -9, 9));
    this.lastX = this.basket.x;
    if (this.run.status !== "playing") return;

    this.wait -= dt;
    if (this.wait <= 0) {
      this.drop();
      this.wait = DAYS[this.run.day].every * Phaser.Math.FloatBetween(0.8, 1.2);
    }
    this.moveItems(dt);
  }

  private drop() {
    const kind = nextKind(this.run.day);
    const margin = this.item * 0.8;
    const sprite = this.add.image(Phaser.Math.FloatBetween(margin, this.w - margin), -this.item, kind)
      .setScale(this.unit).setDepth(10);
    this.falling.push({ sprite, kind, sway: Phaser.Math.FloatBetween(4, 14), phase: Math.random() * 6 });
  }

  private moveItems(dt: number) {
    const speed = this.h / DAYS[this.run.day].fall;
    const rim = this.basket.y - (this.basket.getData("height") as number) * 0.72;
    for (const item of [...this.falling]) {
      const { sprite } = item;
      const wasAbove = sprite.y < rim;
      item.phase += dt * 2.4;
      sprite.y += speed * dt;
      sprite.x += Math.cos(item.phase) * item.sway * dt;
      sprite.setAngle(Math.sin(item.phase) * 14);
      const inside = Math.abs(sprite.x - this.basket.x) < this.basketW * 0.5;
      if (wasAbove && sprite.y >= rim && inside) {
        this.caught(item);
        if (this.wait === DAY_PAUSE || this.run.status !== "playing") return;
      } else if (sprite.y > this.h + this.item) {
        this.remove(item);
      }
    }
  }

  private caught(item: Falling) {
    const { sprite, kind } = item;
    this.falling = this.falling.filter((other) => other !== item);
    this.tweens.add({ targets: sprite, x: this.basket.x, y: this.basket.y - 30, scale: 0.1, alpha: 0, duration: 140, onComplete: () => sprite.destroy() });
    const day = this.run.day;
    this.run = catchItem(this.run, kind);
    const dayOver = this.run.day !== day || this.run.status === "won";
    if (kind === "estragado") {
      sfx.play(this.run.status === "lost" ? "lose" : "bad");
      this.shake();
      this.burst(sprite.x, sprite.y, [0x84a34a, 0x5e7a2c]);
    } else {
      sfx.play(dayOver ? (this.run.status === "won" ? "win" : "level") : kind === "orvalho" ? "golden" : "catch");
      this.popup(sprite.x, sprite.y, kind === "orvalho" ? "+2" : "+1");
      this.burst(sprite.x, sprite.y, kind === "orvalho" ? [0xffd43b, 0xffa94d] : [0xffffff, 0xffe8b0]);
      this.tweens.add({ targets: this.basket, scaleY: 0.92, scaleX: 1.05, duration: 70, yoyo: true });
    }
    if (dayOver || this.run.status === "lost") this.clearSky();
    if (dayOver) this.wait = DAY_PAUSE;
    this.fillHeap();
    this.options.onChange(this.run);
    if (this.run.status !== "playing") this.time.delayedCall(1100, () => this.options.onEnd(this.run));
  }

  private fillHeap() {
    const full = this.run.status === "won" ? 1 : this.run.gathered / DAYS[this.run.day].goal;
    this.heap.forEach((piece, i) => piece.setVisible(i < Math.ceil(full * this.heap.length)));
  }

  private clearSky() {
    for (const { sprite } of this.falling) {
      this.tweens.add({ targets: sprite, alpha: 0, duration: 260, onComplete: () => sprite.destroy() });
    }
    this.falling = [];
  }

  private remove(item: Falling) {
    item.sprite.destroy();
    this.falling = this.falling.filter((other) => other !== item);
  }
}

export function startMana(parent: HTMLElement, options: ManaOptions): GameHandle {
  return createGame(parent, new ManaScene(options));
}
