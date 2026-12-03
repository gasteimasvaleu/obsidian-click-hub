import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { findNames, nameMatches, nameTokens } from "./name.ts";

Deno.test("normaliza caixa, acentos, pontuação, espaços e todas as partículas", () => {
  assertEquals(nameTokens("  MÁRIA, de da do das dos e   Sílva! "), ["maria", "silva"]);
});
Deno.test("encontra nome completo normalizado igual", () => {
  assertEquals(nameMatches("Maria da Silva", nameTokens("MÁRIA SILVA")), true);
});
Deno.test("encontra primeiro nome e pelo menos um sobrenome", () => {
  assertEquals(nameMatches("Maria Souza Silva", nameTokens("Maria Oliveira Silva")), true);
});
Deno.test("não encontra apenas sobrenome sem primeiro nome igual", () => {
  assertEquals(nameMatches("Joana Silva", nameTokens("Maria Silva")), false);
});
Deno.test("não encontra primeiro nome igual sem sobrenome compartilhado", () => {
  assertEquals(nameMatches("Maria Souza", nameTokens("Maria Silva")), false);
});
Deno.test("entrada só com primeiro nome encontra primeiro nome igual", () => {
  assertEquals(nameMatches("Mária", nameTokens("Maria Silva")), true);
  assertEquals(nameMatches("Silva", nameTokens("Maria Silva")), false);
});
Deno.test("retorna somente nomes da entrada, sem mudar sua escrita", () => {
  assertEquals(findNames(["  MÁRIA da Sílva!", "Zorquélio Inventadíssimo"], ["Maria Silva"]), ["  MÁRIA da Sílva!"]);
});
Deno.test("nomes vazios ou só partículas não encontram usuários", () => {
  assertEquals(findNames(["", "de da e", "!!!"], ["Maria Silva", ""]), []);
});