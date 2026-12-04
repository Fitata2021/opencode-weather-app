import type { Config } from "./Config.ts";

export type MenuChoice = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

export interface MenuOption {
  key: MenuChoice;
  label: (config: Config) => string;
  run: (config: Config) => Promise<void>;
}
