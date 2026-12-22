import { expect, test } from "vitest";
import { fixQuiz } from "./fixQuiz";

test("troca quizz por quiz, sem mexer em quizzes", () => {
  expect(fixQuiz("Quizz - Noé")).toBe("Quiz - Noé");
  expect(fixQuiz("Neste quizz, as crianças")).toBe("Neste quiz, as crianças");
  expect(fixQuiz("Jogos e quizzes")).toBe("Jogos e quizzes");
  expect(fixQuiz(null)).toBe("");
});
