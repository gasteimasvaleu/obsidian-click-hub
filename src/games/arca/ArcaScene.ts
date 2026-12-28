import * as Phaser from "phaser";
import type { Art } from "../core/art";
import { BaseScene } from "../core/BaseScene";
import { createGame, pointerAt, type GameHandle } from "../core/createGame";
import { sfx } from "../core/sfx";
import { traySlots } from "../puzzle/pieces";
import { ANIMALS, herd, join, newBoarding, ROUNDS, type Animal, type Boarding } from "./rules";

export const ART = ["arca-fundo", "arca-leao", "arca-elefante", "arca-girafa", "arca-zebra", "arca-ovelha", "arca-coelho", "arca-macaco", "arca-tartaruga"] as const;

export interface ArcaOptions {
  art: Art<(typeof ART)[number]>;
  reducedMotion: boolean;
  onChange: (boarding: Boarding) => void;
  onEnd: (boarding: Boarding) => void;
}

interface Walker {
  kind: Animal;
  /** Place in the meadow, from 0 to 1 each way: survives a turn of the screen. */
  x: number;
  y: number;
  heading: number;
  sprite?: Phaser.GameObjects.Image;
}

class ArcaScene extends BaseScene {
  private boarding = newBoarding();
  private walkers: Walker[] = [];
  private held: Walker | null = null;
  private size = 80;
  private field = new Phaser.Geom.Rectangle();
  private door = { x: 0, y: 0 };
  private clock = 0;
  private wait = 0;

  constructor(private options: ArcaOptions) {
    super("Arca", options.reducedMotion);
  }

  protected build() {
    const { w, h } = this;
    const { art } = this.options;
    const scene = art["arca-fundo"];
    this.picture("fundo", scene, w, h, 0).setOrigin(0);
    // Height of the whole picture on this screen; what does not fit is cut at the bottom.
    const full = Math.max(h, (w * scene.naturalHeight) / scene.naturalWidth);
    this.door = { x: w / 2, y: full * 0.27 };
    const top = Math.min(full * 0.43, h * 0.55);
    this.field.setTo(0, top, w, h * 0.97 - top);
    this.size = Math.min(traySlots(16, this.field.width, this.field.height).size * 0.98, 130);
    for (const kind of ANIMALS) this.picture(kind, art[`arca-${kind}`], this.size).setVisible(false);
    this.held = null;
    for (const walker of this.walkers) walker.sprite = undefined;
    if (!this.walkers.length && this.boarding.status === "playing") this.enter();
    this.place();
  }

  protected begin() {
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      const at = pointerAt(pointer);
      this.held = this.nearest(at, 0.75);
      if (!this.held) return;
      sfx.play("pick");
      this.drag(at);
    });
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => this.held && this.drag(pointerAt(pointer)));
    this.input.on("pointerup", this.drop, this);
    this.input.on("pointerupoutside", this.drop, this);
    this.options.onChange(this.boarding);
  }

  /** New animals, spread over the meadow. */
  private enter() {
    const kinds = herd(this.boarding.round);
    const { cols, rows } = traySlots(kinds.length, this.field.width, this.field.height);
    this.walkers = kinds.map((kind, i) => ({
      kind,
      x: ((i % cols) + 0.5) / cols,
      y: (Math.floor(i / cols) + 0.5) / rows,
      heading: Math.random() * Math.PI * 2,
    }));
  }

  private spot({ x, y }: Walker) {
    const { field, size } = this;
    return { x: field.x + size / 2 + x * (field.width - size), y: field.y + size / 2 + y * (field.height - size) };
  }

  private nearest(at: { x: number; y: number }, reach: number, except?: Walker) {
    let best: Walker | null = null;
    let shortest = this.size * reach;
    for (const walker of this.walkers) {
      if (walker === except) continue;
      const spot = this.spot(walker);
      const distance = Math.hypot(spot.x - at.x, spot.y - at.y);
      if (distance < shortest) [best, shortest] = [walker, distance];
    }
    return best;
  }

  private drag(at: { x: number; y: number }) {
    const { field, size } = this;
    this.held.x = Phaser.Math.Clamp((at.x - field.x - size / 2) / (field.width - size), 0, 1);
    this.held.y = Phaser.Math.Clamp((at.y - field.y - size / 2) / (field.height - size), 0, 1);
  }

  private drop() {
    const { held } = this;
    this.held = null;
    if (!held) return;
    const other = this.nearest(this.spot(held), 0.75, held);
    if (!other) return;
    const { round } = this.boarding;
    this.boarding = join(this.boarding, held.kind, other.kind);
    if (held.kind !== other.kind) {
      sfx.play("bad");
      this.tweens.add({ targets: [held.sprite, other.sprite], angle: { from: -14, to: 14 }, duration: 80, yoyo: true, repeat: 2 });
      // Apart again, so the next touch takes the right one.
      held.x = held.x > 0.5 ? held.x - 0.24 : held.x + 0.24;
    } else {
      this.board(held, other);
      const { status } = this.boarding;
      sfx.play(status === "won" ? "win" : this.boarding.round !== round ? "level" : "golden");
      if (this.boarding.round !== round) this.wait = 1.3;
      if (status === "won") this.time.delayedCall(2000, () => this.options.onEnd(this.boarding));
    }
    this.options.onChange(this.boarding);
  }

  /** The pair walks up the ramp and into the ark. */
  private board(...pair: Walker[]) {
    this.walkers = this.walkers.filter((walker) => !pair.includes(walker));
    const middle = this.spot(pair[1]);
    this.burst(middle.x, middle.y, [0xff6b9d, 0xffd43b]);
    pair.forEach(({ sprite }, i) => {
      const side = i ? 0.42 : -0.42;
      sprite.setDepth(30).setFlipX(i === 1);
      this.tweens.chain({
        targets: sprite,
        tweens: [
          { x: middle.x + side * this.size, y: middle.y - this.size * 0.2, duration: 180 },
          { x: this.door.x + side * this.size * 0.6, y: this.field.y, scale: this.unit * 0.7, duration: 650, ease: "Sine.InOut" },
          { x: this.door.x, y: this.door.y, scale: this.unit * 0.25, alpha: 0, duration: 450 },
        ],
        onComplete: () => sprite.destroy(),
      });
    });
  }

  update(_time: number, ms: number) {
    const dt = Math.min(ms / 1000, 0.05);
    this.clock += dt;
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait <= 0) this.enter();
    }
    const speed = ROUNDS[this.boarding.round].speed * this.size * dt;
    const { width, height } = this.field;
    if (speed) for (const walker of this.walkers) if (walker !== this.held) this.wander(walker, speed / (width - this.size), speed / (height - this.size));
    this.place();
  }

  private wander(walker: Walker, stepX: number, stepY: number) {
    const spot = this.spot(walker);
    const close = this.nearest(spot, 0.95, walker);
    if (close) {
      // Walks away from whoever is in front, so that no animal hides another.
      const other = this.spot(close);
      walker.heading = Math.atan2(spot.y - other.y, spot.x - other.x);
    }
    walker.x += Math.cos(walker.heading) * stepX;
    walker.y += Math.sin(walker.heading) * stepY;
    if (walker.x < 0 || walker.x > 1) walker.heading = Math.PI - walker.heading;
    if (walker.y < 0 || walker.y > 1) walker.heading = -walker.heading;
    walker.x = Phaser.Math.Clamp(walker.x, 0, 1);
    walker.y = Phaser.Math.Clamp(walker.y, 0, 1);
  }

  private place() {
    const moving = ROUNDS[this.boarding.round].speed > 0;
    this.walkers.forEach((walker, i) => {
      walker.sprite ??= this.add.image(0, 0, walker.kind).setScale(this.unit);
      const { x, y } = this.spot(walker);
      const held = walker === this.held;
      const hop = this.reducedMotion || held ? 0 : Math.abs(Math.sin(this.clock * (moving ? 7 : 3) + i)) * this.size * 0.05;
      walker.sprite.setPosition(x, y - hop - (held ? this.size * 0.12 : 0)).setScale(this.unit * (held ? 1.15 : 1)).setDepth(held ? 25 : 5 + y / this.h);
      if (moving && !held) walker.sprite.setFlipX(Math.cos(walker.heading) < 0);
    });
  }
}

export const startArca = (parent: HTMLElement, options: ArcaOptions): GameHandle => createGame(parent, new ArcaScene(options));
