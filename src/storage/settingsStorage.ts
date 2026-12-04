import type { Config } from "../types/Config.ts";
import type { Unit } from "../types/Weather.ts";
import { saveConfig } from "./configStorage.ts";

export async function toggleUnit(config: Config, baseDir?: string): Promise<Unit> {
  config.unit = config.unit === "celsius" ? "fahrenheit" : "celsius";
  await saveConfig(config, baseDir);
  return config.unit;
}
