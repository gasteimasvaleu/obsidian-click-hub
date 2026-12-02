import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { phoneKey } from "./key.ts";

Deno.test("casa com e sem o 9 extra", () => {
  assertEquals(phoneKey("5583999998888"), phoneKey("558399998888"));
  assertEquals(phoneKey("83999998888"), "8399998888");
});
Deno.test("recusa números curtos", () => {
  assertEquals(phoneKey("12345"), null);
});
