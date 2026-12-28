import { describe, expect, it } from "vitest";
import { catchItem, DAYS, HEARTS, manaPoints, newRun, nextKind, type Run } from "./rules";

describe("Maná do Céu", () => {
  it("passes to the next day when the portion is gathered, and wins after the sixth", () => {
    let run = newRun();
    DAYS.forEach(({ goal }, day) => {
      expect(run.day).toBe(day);
      for (let i = 0; i < goal; i++) run = catchItem(run, "mana");
    });
    expect(run.status).toBe("won");
    expect(manaPoints(run)).toBe(40 + HEARTS * 10);
  });

  it("counts the golden one as two, never above the portion of the day", () => {
    const almost: Run = { ...newRun(), day: 5, gathered: DAYS[5].goal - 1 };
    expect(catchItem(almost, "orvalho")).toMatchObject({ gathered: DAYS[5].goal, status: "won" });
    expect(catchItem(newRun(), "orvalho").gathered).toBe(2);
  });

  it("ends when the hearts are over and then ignores what falls", () => {
    let run = newRun();
    for (let i = 0; i < HEARTS; i++) run = catchItem(run, "estragado");
    expect(run).toMatchObject({ hearts: 0, status: "lost" });
    expect(catchItem(run, "mana")).toBe(run);
    expect(manaPoints(run)).toBe(0);
  });

  it("has nothing spoiled on the first day", () => {
    for (let i = 0; i < 100; i++) expect(nextKind(0, () => i / 100)).not.toBe("estragado");
  });
});
