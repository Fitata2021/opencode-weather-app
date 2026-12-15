import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { testHome } from "../setup.ts";
import { rm } from "node:fs/promises";
import { removeCity } from "../../src/actions/removeCity.ts";
import { configPath, loadConfig, saveConfig } from "../../src/storage/configStorage.ts";
import type { City } from "../../src/types/City.ts";
import { cityKey } from "../../src/types/City.ts";
import type { Config } from "../../src/types/Config.ts";

const ottawa: City = { name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" };
const rota: City = { name: "Rota", latitude: 36.6, longitude: -6.4 };

const realPrompt = globalThis.prompt;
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
  stubPrompt("");
});

afterEach(() => {
  globalThis.prompt = realPrompt;
  console.log = realLog;
});

function stubPrompt(answer: string | null): void {
  globalThis.prompt = (() => answer) as unknown as typeof prompt;
}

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

describe("removeCity", () => {
  it("avisa cuando no hay ciudades registradas", async () => {
    await removeCity(makeConfig());
    expect(output()).toContain("Todavía no hay ciudades registradas.");
  });

  it("rechaza una selección fuera de rango", async () => {
    const config = await seed(makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa, rota] }));
    stubPrompt("9");

    await removeCity(config);

    expect(output()).toContain("Selección inválida.");
    expect((await loadConfig()).cities).toHaveLength(2);
  });

  it("elimina la ciudad y reasigna la default", async () => {
    const config = await seed(makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa, rota] }));
    stubPrompt("1");

    await removeCity(config);

    expect(output()).toContain("Ottawa (Ontario, CA) eliminada.");
    const persisted = await loadConfig();
    expect(persisted.cities).toEqual([rota]);
    expect(persisted.defaultCityKey).toBe(cityKey(rota));
  });
});
