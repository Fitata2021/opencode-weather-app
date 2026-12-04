import { getDailyForecast } from "../api/weather.ts";
import { errorMessage, logLine, pause, renderForecast } from "../presentation/output.ts";
import type { Config } from "../types/Config.ts";
import { red, yellow } from "../utils/colors.ts";
import { cityLabel } from "../utils/format.ts";

export async function getForecast(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    logLine("Todavía no hay ciudades registradas.", yellow);
    pause();
    return;
  }

  for (const city of config.cities) {
    try {
      const days = await getDailyForecast(city, config.unit);
      console.log(`\n${renderForecast(city, days, config.unit)}`);
    } catch (error) {
      logLine(`${cityLabel(city)}: ${errorMessage(error)}`, red);
    }
  }

  pause();
}
