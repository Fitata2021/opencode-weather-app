import { logLine, pause } from "../presentation/output.ts";
import { toggleUnit as persistUnit } from "../storage/settingsStorage.ts";
import type { Config } from "../types/Config.ts";
import { green } from "../utils/colors.ts";
import { unitSymbol } from "../utils/format.ts";

export async function toggleUnit(config: Config): Promise<void> {
  const unit = await persistUnit(config);
  logLine(`Unidad cambiada a ${unitSymbol(unit)}.`, green);
  pause();
}
