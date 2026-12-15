import { homedir } from "node:os";
import { join } from "node:path";

export const WIDTH = 40;
export const CONFIG_FILE = "config.json";

// Se resuelve en cada llamada para que los tests puedan redirigir el home
// aunque `homedir()` lo haya leído antes de que el preload cambie el entorno.
export function configDir(): string {
  const globalOverride = (globalThis as Record<string, unknown>).__WEATHER_CLI_TEST_HOME__;
  const override =
    process.env.WEATHER_CLI_HOME || (typeof globalOverride === "string" ? globalOverride : undefined);
  if (override) return join(override, ".weather-cli");

  const envHome = process.platform === "win32" ? process.env.USERPROFILE : process.env.HOME;
  return join(envHome || homedir(), ".weather-cli");
}
