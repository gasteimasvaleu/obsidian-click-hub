import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { buildDetails, type DetailSubscriber, type DetailUser } from "./detail.ts";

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
Deno.test({ name: "detail false preserva exatamente a resposta atual", ignore: !url || !secret, fn: async () => {
  assertEquals(await lookup({ names, detail: false }), { status: 200, body: { encontrados: [], nomesEncontrados: [] } });
}});
Deno.test({ name: "detail true acrescenta details", ignore: !url || !secret, fn: async () => {
  assertEquals(await lookup({ names, detail: true }), { status: 200, body: { encontrados: [], nomesEncontrados: [], details: [] } });
}});

const now = new Date("2026-12-21T12:00:00.000Z");
const users: DetailUser[] = [
  { id: "user-1", created_at: "2026-12-01T10:00:00.000Z", names: ["Maria Silva"] },
  { id: "user-2", created_at: "2026-12-10T10:00:00.000Z", names: ["Maria Souza"] },
];
const subscriber = (userId: string, expiresAt: string | null): DetailSubscriber => ({
  user_id: userId,
  phone: "5583999998888",
  subscription_status: "active",
  subscription_expires_at: expiresAt,
});

Deno.test("unit: telefone duplicado consolida ativo, maior aulas e cadastro mais antigo", () => {
  const details = buildDetails({
    phones: ["(83) 99999-8888"],
    names: [],
    users,
    subscribers: [subscriber("user-1", "2026-12-01T00:00:00.000Z"), subscriber("user-2", "2027-01-01T00:00:00.000Z")],
    lessonCounts: new Map([["user-1", 2], ["user-2", 5]]),
    adminIds: new Set(),
    now,
  });
  assertEquals(details, [{
    key: "(83) 99999-8888",
    matched_by: "phone",
    created_at: "2026-12-01T10:00:00.000Z",
    lessons: 5,
    subscriber_active: true,
  }]);
});

Deno.test("unit: nome ambíguo fica fora de details", () => {
  const details = buildDetails({
    phones: [],
    names: ["Maria"],
    users,
    subscribers: [],
    lessonCounts: new Map(),
    adminIds: new Set(),
    now,
  });
  assertEquals(details, []);
});

Deno.test("unit: nome único preserva a entrada e diferencia ativo de vencido", () => {
  const details = buildDetails({
    phones: [],
    names: ["Maria Silva", "Maria Souza"],
    users,
    subscribers: [subscriber("user-1", "2027-01-01T00:00:00.000Z"), subscriber("user-2", "2026-12-01T00:00:00.000Z")],
    lessonCounts: new Map([["user-1", 3], ["user-2", 4]]),
    adminIds: new Set(),
    now,
  });
  assertEquals(details.map(({ key, matched_by, lessons, subscriber_active }) => ({ key, matched_by, lessons, subscriber_active })), [
    { key: "Maria Silva", matched_by: "name", lessons: 3, subscriber_active: true },
    { key: "Maria Souza", matched_by: "name", lessons: 4, subscriber_active: false },
  ]);
});

Deno.test("unit: administrador conta como assinante ativo", () => {
  const details = buildDetails({
    phones: [],
    names: ["Maria Silva"],
    users: [users[0]],
    subscribers: [],
    lessonCounts: new Map(),
    adminIds: new Set(["user-1"]),
    now,
  });
  assertEquals(details[0].subscriber_active, true);
});
