import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Preload de bun test: redirige el home antes de importar src, para que las
// acciones escriban en un directorio temporal y nunca en ~/.weather-cli real.
export const testHome = mkdtempSync(join(tmpdir(), "weather-cli-home-"));

process.env.WEATHER_CLI_HOME = testHome;
process.env.USERPROFILE = testHome;
process.env.HOME = testHome;

process.on("exit", () => {
  rmSync(testHome, { recursive: true, force: true });
});
