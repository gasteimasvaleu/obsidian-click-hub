import { describe, it, expect } from "vitest";
import { isValidPhone, maskPhone, normalizePhone } from "./phone";

describe("telefone WhatsApp", () => {
  it("aceita 10 e 11 dígitos", () => {
    expect(isValidPhone("(83) 99999-9999")).toBe(true);
    expect(isValidPhone("(83) 9999-9999")).toBe(true);
  });
  it("recusa 9 e 12 dígitos", () => {
    expect(isValidPhone("839999999")).toBe(false);
    expect(isValidPhone("839999999999")).toBe(false);
  });
  it("normaliza com 55 na frente", () => {
    expect(normalizePhone("(83) 99999-9999")).toBe("5583999999999");
    expect(normalizePhone("123")).toBeNull();
  });
  it("aplica a máscara", () => {
    expect(maskPhone("83999999999")).toBe("(83) 99999-9999");
  });
});
