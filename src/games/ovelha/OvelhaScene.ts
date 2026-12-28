import * as Phaser from "phaser";
import type { Art } from "../core/art";
import { BaseScene } from "../core/BaseScene";
import { createGame, imageTexture, pointerAt, type GameHandle } from "../core/createGame";
import { sfx } from "../core/sfx";
import { LEVELS, makeMaze, same, stepTowards, turned, type Maze, type Tile } from "./rules";

export const ART = ["ovelha-grama", "ovelha-arbusto", "ovelha-pastor", "ovelha-ovelhinha", "ovelha-curral"] as const;

export interface Search {
  level: number;
  /** The lamb was found and is going home. */
  found: boolean;
  won: boolean;
}

export interface OvelhaOptions {
  art: Art<(typeof ART)[number]>;
  reducedMotion: boolean;
  /** Height covered by the header. */
  top: () => number;
  onChange: (search: Search) => void;
  onEnd: (search: Search) => void;
}

/** Tiles per second. */
const PACE = 5.5;

class OvelhaScene extends BaseScene {
  private search: Search = { level: 0, found: false, won: false };
  private maze!: Maze;
  private wide = false;
  private at: Tile = { row: 0, col: 0 };
  private next: Tile | null = null;
  /** Part of the way from `at` to `next`. */
  private part = 0;
  private finger: { x: number; y: number } | null = null;
  private keys?: Phaser.Types.Input.Keyboard.CursorKeys;
  private tile = 30;
  private origin = { x: 0, y: 0 };
  private shepherd!: Phaser.GameObjects.Image;
  private lamb!: Phaser.GameObjects.Image;
  private clock = 0;
  private rest = 0;

  constructor(private options: OvelhaOptions) {
    super("Ovelha", options.reducedMotion);
  }

  protected build() {
    const { w, h } = this;
    const { art } = this.options;
    const top = this.options.top();
    const wide = w > h - top;
    if (!this.maze) this.open(wide);
    else if (wide !== this.wide) {
      this.maze = turned(this.maze);
      this.at = { row: this.at.col, col: this.at.row };
      this.next = this.next && { row: this.next.col, col: this.next.row };
    }
    this.wide = wide;
    this.finger = null;

    const rows = this.maze.bushes.length;
    const cols = this.maze.bushes[0].length;
    this.tile = Math.min((w - 8) / cols, (h - top - 20) / rows, 92);
    this.origin = { x: (w - cols * this.tile) / 2, y: top + (h - top - 12 - rows * this.tile) / 2 };
    const { tile } = this;
    imageTexture(this, "grama", art["ovelha-grama"], 220, 220);
    this.add.tileSprite(0, 0, w, h, "grama").setOrigin(0).setTileScale(this.unit);
    // A path of beaten earth, so the way stands out from the grass.
    const path = this.add.graphics().fillStyle(0xf3dfa6, 1);
    this.maze.bushes.forEach((line, row) => line.forEach((bush, col) => {
      if (bush) return;
      const { x, y } = this.spot({ row, col });
      path.fillRoundedRect(x - tile * 0.63, y - tile * 0.63, tile * 1.26, tile * 1.26, tile * 0.1);
    }));
    this.picture("arbusto", art["ovelha-arbusto"], tile * 1.16).setVisible(false);
    this.maze.bushes.forEach((line, row) => line.forEach((bush, col) => {
      if (!bush) return;
      const { x, y } = this.spot({ row, col });
      this.add.image(x, y, "arbusto").setScale(this.unit).setAngle(((row * 7 + col * 13) % 4) * 6 - 9).setDepth(2);
    }));
    const home = this.spot(this.maze.home);
    this.picture("curral", art["ovelha-curral"], tile * 1.7).setPosition(home.x, home.y).setDepth(3);
    this.lamb = this.tall("ovelhinha", art["ovelha-ovelhinha"], tile).setDepth(9);
    this.shepherd = this.tall("pastor", art["ovelha-pastor"], tile * 1.55).setOrigin(0.5, 0.74).setDepth(10);
    this.place();
  }

  protected begin() {
    const follow = (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown) this.finger = pointerAt(pointer);
    };
    this.input.on("pointerdown", follow);
    this.input.on("pointermove", follow);
    const lift = () => { this.finger = null; };
    this.input.on("pointerup", lift);
    this.input.on("pointerupoutside", lift);
    this.keys = this.input.keyboard?.createCursorKeys();
    this.options.onChange(this.search);
  }

  private open(wide: boolean) {
    this.maze = makeMaze(this.search.level, wide);
    this.at = this.maze.home;
    this.next = null;
    this.part = 0;
  }

  private spot({ row, col }: Tile) {
    return { x: this.origin.x + (col + 0.5) * this.tile, y: this.origin.y + (row + 0.5) * this.tile };
  }

  private ahead(): Tile | null {
    const { left, right, up, down } = this.keys ?? {};
    const byKey = { row: (down?.isDown ? 1 : 0) - (up?.isDown ? 1 : 0), col: (right?.isDown ? 1 : 0) - (left?.isDown ? 1 : 0) };
    if (byKey.row || byKey.col) return byKey;
    if (!this.finger) return null;
    const here = this.spot(this.at);
    return { row: (this.finger.y - here.y) / this.tile, col: (this.finger.x - here.x) / this.tile };
  }

  update(_time: number, ms: number) {
    const dt = Math.min(ms / 1000, 0.05);
    this.clock += dt;
    if (this.search.won) return;
    if (this.rest > 0) {
      this.rest -= dt;
      if (this.rest > 0) return;
      this.open(this.wide);
      this.children.removeAll(true);
      this.build();
      return;
    }
    let left = dt * PACE;
    while (left > 0) {
      if (!this.next) {
        const ahead = this.ahead();
        this.next = ahead && stepTowards(this.maze, this.at, ahead);
        if (!this.next) break;
      }
      const used = Math.min(left, 1 - this.part);
      this.part += used;
      left -= used;
      if (this.part < 1) break;
      this.at = this.next;
      this.next = null;
      this.part = 0;
      if (this.arrived()) break;
    }
    this.place();
  }

  /** True when this step ended the maze. */
  private arrived() {
    const { maze, at, search } = this;
    const { x, y } = this.spot(at);
    if (!search.found && same(at, maze.lamb)) {
      this.search = { ...search, found: true };
      sfx.play("golden");
      this.burst(x, y, [0xff6b9d, 0xffffff]);
      this.popup(x, y, "♥");
      this.options.onChange(this.search);
    } else if (search.found && same(at, maze.home)) {
      const won = search.level === LEVELS.length - 1;
      sfx.play(won ? "win" : "level");
      this.burst(x, y, [0xffd43b, 0xffffff]);
      this.search = won ? { ...search, won } : { level: search.level + 1, found: false, won };
      this.finger = null;
      this.rest = won ? 0 : 0.9;
      this.options.onChange(this.search);
      if (won) this.time.delayedCall(1100, () => this.options.onEnd(this.search));
      return true;
    }
    return false;
  }

  private place() {
    const { tile, next } = this;
    const from = this.spot(this.at);
    const to = this.spot(next ?? this.at);
    const x = from.x + (to.x - from.x) * this.part;
    const y = from.y + (to.y - from.y) * this.part;
    const step = this.reducedMotion || !next ? 0 : Math.sin(this.clock * 16);
    this.shepherd.setPosition(x, y - Math.abs(step) * tile * 0.06).setAngle(step * 4);
    if (this.search.found) {
      // Carried on the shoulders, as in the parable.
      this.lamb.setPosition(this.shepherd.x + tile * 0.2, this.shepherd.y - tile * 0.32).setScale(this.unit * 0.6).setDepth(11);
      return;
    }
    const wait = this.spot(this.maze.lamb);
    const call = this.reducedMotion ? 0 : Math.max(0, Math.sin(this.clock * 4));
    this.lamb.setPosition(wait.x, wait.y - call * tile * 0.12).setAngle(call * 6);
  }
}

export const startOvelha = (parent: HTMLElement, options: OvelhaOptions): GameHandle => createGame(parent, new OvelhaScene(options));
