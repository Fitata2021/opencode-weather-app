import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { testHome } from "../setup.ts";
import { rm } from "node:fs/promises";
import { toggleUnit } from "../../src/actions/toggleUnit.ts";
import { configPath, loadConfig } from "../../src/storage/configStorage.ts";
import type { Config } from "../../src/types/Config.ts";

const realLog = console.log;
let logs: string[] = [];

beforeEach(async () => {
  process.env.WEATHER_CLI_HOME = testHome;
  const path = configPath();
  if (!path.startsWith(testHome)) {
    throw new Error(`El home de tests no está aislado: ${path}`);
  }
  await rm(path, { force: true });

  logs = [];
  console.log = (...args: unknown[]) => {
    logs.push(args.map((arg) => String(arg)).join(" "));
  };
});

afterEach(() => {
  console.log = realLog;
});

function makeConfig(overrides: Partial<Config> = {}): Config {
  return { defaultCityKey: null, cities: [], unit: "celsius", ...overrides };
}

function output(): string {
  return logs.join("\n");
}

describe("toggleUnit", () => {
  it("pasa de celsius a fahrenheit y persiste", async () => {
    const config = makeConfig();

    await toggleUnit(config);

    expect(config.unit).toBe("fahrenheit");
    expect(output()).toContain("Unidad cambiada a °F.");
    expect((await loadConfig()).unit).toBe("fahrenheit");
  });

  it("vuelve de fahrenheit a celsius", async () => {
    const config = makeConfig({ unit: "fahrenheit" });

    await toggleUnit(config);

    expect(config.unit).toBe("celsius");
    expect(output()).toContain("Unidad cambiada a °C.");
    expect((await loadConfig()).unit).toBe("celsius");
  });
});
