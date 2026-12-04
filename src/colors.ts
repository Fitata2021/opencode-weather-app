const CODES = {
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  bold: "\x1b[1m",
  reset: "\x1b[0m",
} as const;

interface Environment {
  [key: string]: string | undefined;
}

export function supportsColor(
  env: Environment = process.env,
  isTTY: boolean = process.stdout?.isTTY === true,
): boolean {
  if (env.FORCE_COLOR !== undefined) return env.FORCE_COLOR !== "0";
  if (env.NO_COLOR !== undefined) return false;
  if (env.TERM === "dumb") return false;
  return isTTY;
}

function paint(code: string, text: string): string {
  return supportsColor() ? `${code}${text}${CODES.reset}` : text;
}

export function cyan(text: string): string {
  return paint(CODES.cyan, text);
}

export function yellow(text: string): string {
  return paint(CODES.yellow, text);
}

export function green(text: string): string {
  return paint(CODES.green, text);
}

export function red(text: string): string {
  return paint(CODES.red, text);
}

export function bold(text: string): string {
  return paint(CODES.bold, text);
}
