/** Mantém só dígitos, até 11 (DDD + número). */
export function onlyLocalDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, 11);
}

/** Máscara (83) 99999-9999 ou (83) 9999-9999. */
export function maskPhone(value: string): string {
  const d = onlyLocalDigits(value);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const rest = d.slice(2);
  const split = rest.length > 8 ? 5 : 4;
  if (rest.length <= split) return `(${ddd}) ${rest}`;
  return `(${ddd}) ${rest.slice(0, split)}-${rest.slice(split)}`;
}

/** Válido com DDD + 8 ou 9 dígitos (10 ou 11 no total). */
export function isValidPhone(value: string): boolean {
  const d = value.replace(/\D/g, "");
  return (d.length === 10 || d.length === 11) && !d.startsWith("0");
}

/** Normaliza para 55 + DDD + número, só dígitos. */
export function normalizePhone(value: string): string | null {
  if (!isValidPhone(value)) return null;
  return `55${value.replace(/\D/g, "")}`;
}
