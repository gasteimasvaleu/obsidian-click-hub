import * as Phaser from "phaser";
import type { Art } from "../core/art";
import { BaseScene } from "../core/BaseScene";
import { createGame, pointerAt, type GameHandle } from "../core/createGame";
import { sfx } from "../core/sfx";
import { field, flight, isHit, land, launch, newDuel, ROUNDS, type Duel, type Point } from "./rules";

export const ART = ["davi-fundo", "davi-davi", "davi-golias", "davi-golias-tonto", "davi-escudo", "davi-pedrinha"] as const;

export interface DaviOptions {
  art: Art<(typeof ART)[number]>;
  reducedMotion: boolean;
  onChange: (duel: Duel) => void;
  onEnd: (duel: Duel) => void;
}

/** Shorter pulls are taken as a mistake and do not throw. */
const MIN_PULL = 24;

class DaviScene extends BaseScene {
  private duel = newDuel();
  private time0 = 0;
  private aim: { from: Point; pull: Point } | null = null;
  private stone: { from: Point; speed: Point; t: number } | null = null;
  private rest = 0;
  private david!: Phaser.GameObjects.Image;
  private goliath!: Phaser.GameObjects.Image;
  private shield!: Phaser.GameObjects.Image;
  private pebble!: Phaser.GameObjects.Image;
  private lines!: Phaser.GameObjects.Graphics;
  private spots = field(1, 1);

  constructor(private options: DaviOptions) {
    super("Davi", options.reducedMotion);
  }

  protected build() {
    const { w, h } = this;
    const { art } = this.options;
    this.picture("fundo", art["davi-fundo"], w, h).setOrigin(0);
    this.spots = field(w, h);
    const { boy, giant, david } = this.spots;
    this.tall("tonto", art["davi-golias-tonto"], giant * 0.74).setVisible(false);
    this.goliath = this.tall("golias", art["davi-golias"], giant).setOrigin(0.5, 1).setDepth(5);
    if (this.duel.status === "won") this.goliath.setTexture("tonto");
    this.shield = this.picture("escudo", art["davi-escudo"], giant * 0.32).setDepth(8);
    this.david = this.tall("davi", art["davi-davi"], boy).setOrigin(0.5, 1).setPosition(david.x, david.y).setDepth(10);
    this.lines = this.add.graphics().setDepth(12);
    this.pebble = this.picture("pedrinha", art["davi-pedrinha"], Math.max(18, boy * 0.13)).setDepth(15);
    this.aim = null;
    // Turned in the middle of a throw: the stone goes back to the sling, without losing a heart.
    this.stone = null;
    this.place();
  }

  protected begin() {
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.duel.status !== "playing" || this.stone || this.rest > 0) return;
      this.aim = { from: pointerAt(pointer), pull: { x: 0, y: 0 } };
      sfx.play("pick");
    });
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!this.aim) return;
      const at = pointerAt(pointer);
      this.aim.pull = { x: at.x - this.aim.from.x, y: at.y - this.aim.from.y };
    });
    const release = () => {
      const { aim } = this;
      this.aim = null;
      if (!aim || Math.hypot(aim.pull.x, aim.pull.y) < MIN_PULL) return;
      this.stone = { from: this.spots.pouch, speed: launch(aim.pull, this.w, this.h), t: 0 };
      sfx.play("drop");
    };
    this.input.on("pointerup", release);
    this.input.on("pointerupoutside", release);
    this.options.onChange(this.duel);
  }

  private get round() {
    return ROUNDS[Math.min(this.duel.hits, ROUNDS.length - 1)];
  }

  update(_time: number, ms: number) {
    const dt = Math.min(ms / 1000, 0.05);
    this.rest = Math.max(0, this.rest - dt);
    if (this.duel.status === "playing") this.time0 += dt;
    this.place();
    // Small steps, so a fast stone never jumps over the target.
    for (let i = 0; i < 4 && this.stone; i++) this.fly(dt / 4);
  }

  private place() {
    const { w, h, round } = this;
    const { goliath, hand, pouch } = this.spots;
    if (this.duel.status !== "won") {
      this.goliath.setPosition(goliath.x + Math.sin(this.time0 * round.pace) * w * round.sway, goliath.y);
      if (!this.reducedMotion) this.goliath.setAngle(round.pace ? Math.sin(this.time0 * round.pace * 4) * 2 : 0);
    } else this.goliath.setPosition(goliath.x, goliath.y);
    this.shield.setVisible(round.shield && this.duel.status === "playing")
      .setPosition(w * 0.47, h * (0.42 + Math.sin(this.time0 * 1.2) * 0.16))
      .setAngle(this.time0 * 40);
    this.lines.clear();
    this.pebble.setVisible(this.duel.status === "playing" && this.rest === 0 || !!this.stone);
    if (this.stone) {
      const { from, speed, t } = this.stone;
      const at = flight(from, speed, h, t);
      this.pebble.setPosition(at.x, at.y).setAngle(t * 500);
      return;
    }
    const { aim } = this;
    if (!aim) {
      this.pebble.setPosition(pouch.x, pouch.y).setAngle(0);
      return;
    }
    const length = Math.hypot(aim.pull.x, aim.pull.y) || 1;
    const shown = Math.min(length, Math.min(w, h) * 0.36) * 0.5;
    const held = { x: pouch.x + (aim.pull.x / length) * shown, y: pouch.y + (aim.pull.y / length) * shown };
    this.lines.lineStyle(4, 0x7a4a1e, 1).lineBetween(hand.x - 4, hand.y, held.x - 5, held.y).lineBetween(hand.x + 4, hand.y, held.x + 5, held.y);
    this.pebble.setPosition(held.x, held.y);
    if (length < MIN_PULL) return;
    const speed = launch(aim.pull, w, h);
    for (let i = 1; i <= 26 * round.preview; i++) {
      const at = flight(pouch, speed, h, i * 0.055);
      this.lines.fillStyle(0xffffff, 1 - i / 34).fillCircle(at.x, at.y, 5 - i * 0.1);
    }
  }

  private fly(dt: number) {
    this.stone.t += dt;
    const { from, speed, t } = this.stone;
    const at = flight(from, speed, this.h, t);
    const { goliath, shield } = this;
    if (shield.visible && Math.hypot(at.x - shield.x, at.y - shield.y) < shield.displayWidth * 0.5) {
      this.burst(at.x, at.y, [0xe0a95b, 0xffffff]);
      this.landed(false);
    } else if (isHit(at, goliath, this.spots.giant)) {
      this.burst(at.x, at.y, [0xffd43b, 0xffffff]);
      this.popup(at.x, at.y, "+1");
      this.landed(true);
    } else if (at.y > this.h * 0.97 || at.x > this.w * 1.15 || at.x < -this.w * 0.15) this.landed(false);
  }

  private landed(hit: boolean) {
    this.stone = null;
    this.rest = 0.45;
    this.duel = land(this.duel, hit);
    const { status } = this.duel;
    if (hit) {
      sfx.play(status === "won" ? "win" : "level");
      if (status === "won") {
        this.goliath.setTexture("tonto").setAngle(0);
        this.shake();
      } else this.tweens.add({ targets: this.goliath, alpha: 0.4, duration: 90, yoyo: true, repeat: 2 });
    } else {
      sfx.play(status === "lost" ? "lose" : "bad");
    }
    this.options.onChange(this.duel);
    if (status !== "playing") this.time.delayedCall(status === "won" ? 1700 : 1000, () => this.options.onEnd(this.duel));
  }
}

export const startDavi = (parent: HTMLElement, options: DaviOptions): GameHandle => createGame(parent, new DaviScene(options));
