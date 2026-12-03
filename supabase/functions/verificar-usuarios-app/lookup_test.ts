import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

const url = Deno.env.get("SUPABASE_URL");
const secret = Deno.env.get("APP_LOOKUP_SECRET");
const names = ["Zorquelio Xantrofaldino", "Pluvexandra Quirzomatina"];

async function lookup(body: unknown, authenticated = true): Promise<{ status: number; body: unknown }> {
  if (!url || !secret) throw new Error("Missing test configuration");
  const response = await fetch(`${url}/functions/v1/verificar-usuarios-app`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(authenticated ? { "x-lookup-secret": secret } : {}) },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

Deno.test({ name: "sem header retorna 401", ignore: !url || !secret, fn: async () => {
  assertEquals((await lookup({ names }, false)).status, 401);
}});
Deno.test({ name: "dois nomes inventados retornam somente listas vazias", ignore: !url || !secret, fn: async () => {
  assertEquals(await lookup({ names }), { status: 200, body: { encontrados: [], nomesEncontrados: [] } });
}});
Deno.test({ name: "aceita names e phones juntos", ignore: !url || !secret, fn: async () => {
  assertEquals(await lookup({ names, phones: ["12345"] }), { status: 200, body: { encontrados: [], nomesEncontrados: [] } });
}});
Deno.test({ name: "aceita 500 nomes por chamada", ignore: !url || !secret, fn: async () => {
  assertEquals((await lookup({ names: Array(500).fill(names[0]) })).status, 200);
}});
Deno.test({ name: "recusa mais de 500 nomes por chamada", ignore: !url || !secret, fn: async () => {
  assertEquals((await lookup({ names: Array(501).fill(names[0]) })).status, 400);
}});
Deno.test({ name: "preserva chamadas só com phones", ignore: !url || !secret, fn: async () => {
  assertEquals(await lookup({ phones: ["12345"] }), { status: 200, body: { encontrados: [], nomesEncontrados: [] } });
}});
Deno.test({ name: "recusa chamada sem phones nem names", ignore: !url || !secret, fn: async () => {
  assertEquals((await lookup({})).status, 400);
}});