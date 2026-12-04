import { logLine, pause, renderCities } from "../presentation/output.ts";
import type { Config } from "../types/Config.ts";
import { yellow } from "../utils/colors.ts";

export function showCities(config: Config): void {
  console.log(`\n${renderCities(config)}`);
}

export async function listCities(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    logLine("Todavía no hay ciudades registradas.", yellow);
    pause();
    return;
  }

  showCities(config);
  pause();
}
