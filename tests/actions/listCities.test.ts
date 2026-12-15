import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { rm } from "node:fs/promises";
import { listCities } from "../../src/actions/listCities.ts";
import { configPath, loadConfig, saveConfig } from "../../src/storage/configStorage.ts";
import type { City } from "../../src/types/City.ts";
import { cityKey } from "../../src/types/City.ts";
import type { Config } from "../../src/types/Config.ts";
import { testHome } from "../setup.ts";

const ottawa: City = { name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" };
const rota: City = { name: "Rota", latitude: 36.6, longitude: -6.4 };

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

async function seed(config: Config): Promise<Config> {
  await saveConfig(config);
  return loadConfig();
}

describe("listCities", () => {
  it("avisa cuando no hay ciudades registradas", async () => {
    await listCities(makeConfig());
    expect(output()).toContain("Todavía no hay ciudades registradas.");
  });

  it("lista las ciudades y marca la default", async () => {
    const config = await seed(makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa, rota] }));

    await listCities(config);

    expect(output()).toContain("1. Ottawa (Ontario, CA) *");
    expect(output()).toContain("2. Rota");
    });
});
