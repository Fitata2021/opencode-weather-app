export function ask(message: string): string {
  return (prompt(message) ?? "").trim();
}

export function pickIndex(count: number, input: string): number | null {
  if (!/^\d+$/.test(input)) return null;
  const index = Number.parseInt(input, 10) - 1;
  return index >= 0 && index < count ? index : null;
}
