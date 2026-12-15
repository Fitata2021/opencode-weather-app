import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const key = "__WEATHER_CLI_TEST_HOME__";
const g = globalThis as Record<string, unknown>;

// Preload de bun test: redirige el home antes de importar src, para que las
// acciones escriban en un directorio temporal y nunca en ~/.weather-cli real.
const existing = g[key];
export const testHome =
  typeof existing === "string" && existing.length > 0
    ? existing
    : mkdtempSync(join(tmpdir(), "weather-cli-home-"));

function applyTestHome(): void {
  g[key] = testHome;
  process.env.WEATHER_CLI_HOME = testHome;
  process.env.USERPROFILE = testHome;
  process.env.HOME = testHome;
}

applyTestHome();

if (!g[`${key}_CLEANUP__`]) {
  g[`${key}_CLEANUP__`] = true;
  process.on("exit", () => {
    rmSync(testHome, { recursive: true, force: true });
  });
}
