import * as Phaser from "phaser";
import type { Art } from "../core/art";
import { BaseScene } from "../core/BaseScene";
import { createGame, type GameHandle } from "../core/createGame";
import { sfx } from "../core/sfx";
import { GRAVITY, HEART_EVERY, JUMP, LENGTH, meet, newWalk, nextStretch, plan, SIZE, STRETCHES, type Item, type Walk } from "./rules";

export const ART = ["mar-fundo", "mar-moises-correndo", "mar-moises-pulando", "mar-pedra", "mar-coral", "mar-tamborim"] as const;

export interface MarOptions {
  art: Art<(typeof ART)[number]>;
  reducedMotion: boolean;
  /** `clock`: seconds of the stretch already walked. */
  onChange: (walk: Walk, clock: number) => void;
  onEnd: (walk: Walk) => void;
}

/** Seconds without losing another heart after a bump. */
const SAFE = 1.4;

class MarScene extends BaseScene {
  private walk = newWalk();
  private items: (Item & { sprite?: Phaser.GameObjects.Image })[] = plan(0);
  private clock = 0;
  private scroll = 0;
  private lift = 0;
  private speedY = 0;
  private jumps = 0;
  private safe = 0;
  private second = 0;
  private tiles: Phaser.GameObjects.Image[] = [];
  private moses!: Phaser.GameObjects.Image;
  private shadow!: Phaser.GameObjects.Ellipse;
  private size = 110;
  private ground = 0;

  constructor(private options: MarOptions) {
    super("Mar", options.reducedMotion);
  }

  protected build() {
    const { w, h } = this;
    const { art } = this.options;
    this.size = Phaser.Math.Clamp(Math.min(w * 0.35, h * 0.2), 96, 200);
    this.ground = h * 0.89;
    const sea = art["mar-fundo"];
    if (!this.textures.exists("mar-fundo")) this.textures.addImage("mar-fundo", sea);
    const tileW = (h * sea.naturalWidth) / sea.naturalHeight;
    this.tiles = Array.from({ length: Math.ceil(w / tileW) + 1 }, () => this.add.image(0, 0, "mar-fundo").setOrigin(0).setDisplaySize(tileW + 1, h));
    for (const kind of ["pedra", "coral", "tamborim"] as const) this.picture(kind, art[`mar-${kind}`], this.size * SIZE[kind].w).setVisible(false);
    this.tall("pulando", art["mar-moises-pulando"], this.size * 0.95).setVisible(false);
    this.shadow = this.add.ellipse(w * 0.24, this.ground, this.size * 0.6, this.size * 0.12, 0x5b3a12, 0.28).setDepth(9);
    this.moses = this.tall("correndo", art["mar-moises-correndo"], this.size).setOrigin(0.5, 1).setDepth(20);
    this.moses.x = this.shadow.x;
    for (const item of this.items) item.sprite = undefined;
    this.place();
  }

  protected begin() {
    this.input.on("pointerdown", this.jump, this);
    this.input.keyboard?.on("keydown-SPACE", this.jump, this);
    this.input.keyboard?.on("keydown-UP", this.jump, this);
    this.options.onChange(this.walk, 0);
  }

  private jump() {
    if (this.walk.status !== "playing" || this.jumps === 2) return;
    this.jumps += 1;
    this.speedY = this.jumps === 1 ? JUMP : JUMP * 0.8;
    this.lift = Math.max(this.lift, 0.001);
    sfx.play("pick");
  }

  private get pace() {
    return Phaser.Math.Clamp(this.w * 0.62, 215, 430) * STRETCHES[this.walk.stretch].speed;
  }

  update(_time: number, ms: number) {
    const dt = Math.min(ms / 1000, 0.05);
    if (this.walk.status === "lost") return;
    this.scroll += this.pace * dt * 0.45;
    if (this.lift > 0) {
      this.speedY -= GRAVITY * dt;
      this.lift += this.speedY * dt;
      if (this.lift <= 0) {
        this.lift = 0;
        this.jumps = 0;
        this.burst(this.moses.x, this.ground, [0xf6d9a0]);
      }
    }
    this.safe = Math.max(0, this.safe - dt);
    if (this.walk.status === "playing") {
      this.clock += dt;
      this.meetItems();
    }
    this.place();
    if (this.walk.status !== "playing") return;
    if (this.clock >= LENGTH) this.finishStretch();
    else if (Math.floor(this.clock) !== this.second) {
      this.second = Math.floor(this.clock);
      this.options.onChange(this.walk, this.clock);
    }
  }

  /** Puts everything where the clock says. */
  private place() {
    const { size, ground, moses } = this;
    const tileW = this.tiles[0].displayWidth - 1;
    this.tiles.forEach((tile, i) => {
      const index = Math.floor(this.scroll / tileW) + i;
      // Every other one mirrored, so the edges always match.
      tile.setX(index * tileW - this.scroll).setFlipX(index % 2 === 1);
    });
    const flying = this.lift > 0;
    const step = this.reducedMotion ? 0 : Math.sin(this.clock * 15);
    moses.setTexture(flying ? "pulando" : "correndo");
    moses.setY(ground - this.lift * size - (flying ? 0 : Math.abs(step) * size * 0.05)).setAngle(flying ? -5 : step * 3);
    moses.setAlpha(this.safe > 0 && Math.floor(this.safe * 9) % 2 ? 0.35 : 1);
    this.shadow.setScale(1 - Math.min(0.55, this.lift * 0.4));
    for (const item of this.items) {
      const x = moses.x + (item.at - this.clock) * this.pace;
      if (x < -size || x > this.w + size) {
        item.sprite?.setVisible(false);
        continue;
      }
      item.sprite ??= this.add.image(0, 0, item.kind).setScale(this.unit).setOrigin(0.5, 1).setDepth(item.kind === "tamborim" ? 15 : 10);
      const float = item.kind === "tamborim" ? Math.sin(this.clock * 4 + item.at) * size * 0.04 : 0;
      item.sprite.setVisible(true).setPosition(x, ground + size * 0.03 - item.lift * size + float);
    }
  }

  private meetItems() {
    for (const item of [...this.items]) {
      const distance = Math.abs(item.at - this.clock) * this.pace / this.size;
      const { w, h } = SIZE[item.kind];
      if (item.kind === "tamborim") {
        // From the feet to the raised staff.
        if (distance < 0.42 && this.lift < item.lift + h && this.lift + 1 > item.lift) this.touch(item);
      } else if (this.safe === 0 && distance < w * 0.35 + 0.14 && this.lift < h * 0.75) this.touch(item);
    }
  }

  private touch(item: MarScene["items"][number]) {
    const { sprite } = item;
    this.items = this.items.filter((other) => other !== item);
    const x = sprite?.x ?? this.moses.x;
    const y = (sprite?.y ?? this.ground) - this.size * 0.2;
    sprite?.destroy();
    this.walk = meet(this.walk, item.kind);
    if (item.kind === "tamborim") {
      const heart = this.walk.tambourines % HEART_EVERY === 0;
      sfx.play(heart ? "golden" : "catch");
      this.popup(x, y, heart ? "+♥" : "+1");
      this.burst(x, y, [0xffd43b, 0xff6b6b]);
    } else {
      this.safe = SAFE;
      sfx.play(this.walk.status === "lost" ? "lose" : "bad");
      this.shake();
      this.burst(x, y, [0xd9b382, 0x9aa5b1]);
      if (this.walk.status === "lost") {
        this.moses.setAlpha(1).setY(this.ground);
        this.end();
      }
    }
    this.options.onChange(this.walk, this.clock);
  }

  private finishStretch() {
    for (const { sprite } of this.items) sprite?.destroy();
    this.walk = nextStretch(this.walk);
    sfx.play(this.walk.status === "won" ? "win" : "level");
    if (this.walk.status === "won") {
      this.items = [];
      this.tweens.add({ targets: [this.moses, this.shadow], x: this.w + this.size, duration: 900, ease: "Quad.In" });
      this.end();
    } else {
      this.items = plan(this.walk.stretch);
      this.clock = 0;
      this.second = 0;
    }
    this.options.onChange(this.walk, this.clock);
  }

  private end() {
    this.time.delayedCall(1100, () => this.options.onEnd(this.walk));
  }
}

export const startMar = (parent: HTMLElement, options: MarOptions): GameHandle => createGame(parent, new MarScene(options));
