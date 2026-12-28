import { describe, expect, it } from "vitest";
import { ADVENTURES } from "./adventures";
import { boardingPoints, herd, join, newBoarding, ROUNDS as HERDS } from "./arca/rules";
import { APP_GAMES } from "./catalog";
import { gamePicture } from "./core/art";
import { duelPoints, field, flight, isHit, land, launch, newDuel, ROUNDS } from "./davi/rules";
import { AIR, HEARTS, LENGTH, meet, newWalk, nextStretch, plan, STRETCHES, walkPoints } from "./mar-vermelho/rules";
import { DIRECTIONS, distances, isOpen, LEVELS, makeMaze, stepTowards, turned } from "./ovelha/rules";

const times = (n: number, run: () => void) => Array.from({ length: n }).forEach(run);

it("has a page and pictures for every adventure of the catalogue", () => {
  expect(APP_GAMES.filter((game) => game.type === "adventure").map((game) => game.id).sort()).toEqual(Object.keys(ADVENTURES).sort());
  for (const { background, picture, steps, win, lose, hearts } of Object.values(ADVENTURES)) {
    for (const path of [background, picture, win.picture, ...steps.map((step) => step.image), ...(lose ? [lose.picture] : [])]) expect(gamePicture(path), path).toBeTruthy();
    expect(!!lose).toBe(hearts > 0);
  }
});

describe("Mar Vermelho", () => {
  it("always leaves time to land and jump again", () => times(50, () => STRETCHES.forEach((_, stretch) => {
    const blocks = plan(stretch).filter((item) => item.kind !== "tamborim");
    expect(blocks.length).toBeGreaterThan(5);
    blocks.slice(1).forEach((item, i) => expect(item.at - blocks[i].at).toBeGreaterThan(AIR + 0.4));
    expect(blocks.at(-1).at).toBeLessThan(LENGTH);
  })));

  it("loses at the third bump, and five tambourines give a heart back", () => {
    let walk = meet(newWalk(), "pedra");
    times(5, () => { walk = meet(walk, "tamborim"); });
    expect(walk.hearts).toBe(HEARTS);
    times(3, () => { walk = meet(walk, "coral"); });
    expect(walk.status).toBe("lost");
    expect(walkPoints(walk)).toBe(0);
    expect(walkPoints(nextStretch(nextStretch(nextStretch(newWalk()))))).toBe(70);
  });
});

describe("Davi e Golias", () => {
  it.each([[296, 560], [390, 844], [820, 1180], [656, 820]])("reaches Goliath from the sling on %i × %i", (w, h) => {
    const { pouch, goliath, giant } = field(w, h);
    const reach = Math.min(w, h) * 0.36;
    let hits = 0;
    for (let angle = 95; angle < 180; angle += 3) for (let power = 0.4; power <= 1; power += 0.1) {
      const speed = launch({ x: Math.cos((angle * Math.PI) / 180) * reach * power, y: Math.sin((angle * Math.PI) / 180) * reach * power }, w, h);
      for (let t = 0; t < 4; t += 0.01) {
        if (isHit(flight(pouch, speed, h, t), goliath, giant)) { hits++; break; }
      }
    }
    expect(hits).toBeGreaterThan(15);
  });

  it("wins with five hits and loses with three misses", () => {
    let duel = land(newDuel(), false);
    ROUNDS.forEach(() => { duel = land(duel, true); });
    expect(duel).toMatchObject({ status: "won", hearts: 2 });
    expect(duelPoints(duel)).toBe(60);
    duel = newDuel();
    times(3, () => { duel = land(duel, false); });
    expect(duel.status).toBe("lost");
  });
});

describe("Arca de Noé", () => {
  it("brings two of each kind and boards them all", () => {
    let boarding = newBoarding();
    HERDS.forEach(({ pairs }, round) => {
      const animals = herd(round);
      const kinds = [...new Set(animals)];
      expect(kinds).toHaveLength(pairs);
      kinds.forEach((kind) => {
        expect(animals.filter((animal) => animal === kind)).toHaveLength(2);
        boarding = join(boarding, kind, kind);
      });
    });
    expect(boarding.status).toBe("won");
    expect(boardingPoints(boarding)).toBe(70);
    expect(boardingPoints({ ...boarding, mistakes: 40 })).toBe(40);
    expect(join(newBoarding(), "leao", "zebra")).toMatchObject({ aboard: 0, mistakes: 1 });
  });
});

describe("Ovelha Perdida", () => {
  it("always has a way from home to the lamb, far from it, also when turned", () => times(40, () => LEVELS.forEach(({ short, long }, level) => {
    const maze = makeMaze(level, false);
    expect([maze.bushes.length, maze.bushes[0].length]).toEqual([long * 2 + 1, short * 2 + 1]);
    for (const { bushes, home, lamb } of [maze, turned(maze)]) {
      const steps = distances({ bushes }, home)[lamb.row][lamb.col];
      expect(steps).toBeGreaterThan(3);
      expect(steps).toBeLessThan(Infinity);
    }
  })));

  it("follows the finger only through open paths", () => times(20, () => {
    const maze = makeMaze(1, true);
    for (const direction of DIRECTIONS) {
      const next = stepTowards(maze, maze.home, direction);
      const expected = { row: maze.home.row + direction.row, col: maze.home.col + direction.col };
      expect(next).toEqual(isOpen(maze, expected) ? expected : null);
    }
    expect(stepTowards(maze, maze.home, { row: 0.2, col: -0.3 })).toBeNull();
  }));
});
