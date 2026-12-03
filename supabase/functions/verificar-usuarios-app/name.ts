const particles = new Set(["de", "da", "do", "das", "dos", "e"]);

export function nameTokens(raw: string): string[] {
  return raw.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/u)
    .filter((token) => token.length > 0 && !particles.has(token));
}

export function nameMatches(input: string, userTokens: string[]): boolean {
  const tokens = nameTokens(input);
  if (tokens.length === 0 || userTokens.length === 0) return false;
  if (tokens.join(" ") === userTokens.join(" ")) return true;
  if (tokens[0] !== userTokens[0]) return false;
  return tokens.length === 1 || tokens.slice(1).some((token) => userTokens.slice(1).includes(token));
}

export function findNames(inputs: string[], userNames: string[]): string[] {
  const byFirst = new Map<string, string[][]>();
  for (const name of userNames) {
    const tokens = nameTokens(name);
    const first = tokens[0];
    if (!first) continue;
    const group = byFirst.get(first) ?? [];
    group.push(tokens);
    byFirst.set(first, group);
  }
  return inputs.filter((input) => {
    const first = nameTokens(input)[0];
    return first !== undefined && (byFirst.get(first) ?? []).some((tokens) => nameMatches(input, tokens));
  });
}