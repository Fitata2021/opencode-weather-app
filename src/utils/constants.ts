import { homedir } from "node:os";
import { join } from "node:path";

export const WIDTH = 40;
export const CONFIG_DIR = join(homedir(), ".weather-cli");
export const CONFIG_FILE = "config.json";
