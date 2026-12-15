import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { rm } from "node:fs/promises";
import { addCity } from "../../src/actions/addCity.ts";
import { configPath, loadConfig, saveConfig } from "../../src/storage/configStorage.ts";
import type { City } from "../../src/types/City.ts";
import { cityKey } from "../../src/types/City.ts";
import type { Config } from "../../src/types/Config.ts";
import { testHome } from "../setup.ts";

const ottawa: City = { name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" };
const rota: City = { name: "Rota", latitude: 36.6, longitude: -6.4 };

const realPrompt = globalThis.prompt;
const realFetch = globalThis.fetch;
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
  globalThis.fetch = realFetch;
  console.log = realLog;
});

function stubPrompt(answer: string | null): void {
  globalThis.prompt = (() => answer) as unknown as typeof prompt;
}

function stubFetch(payload: unknown, status = 200): void {
  const fake = async () => Response.json(payload, { status });
  globalThis.fetch = fake as unknown as typeof fetch;
}

function geocoding(city: City) {
  return {
    results: [
      {
        name: city.name,
        latitude: city.latitude,
        longitude: city.longitude,
        admin1: city.admin1,
        country_code: city.countryCode,
      },
    ],
  };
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

describe("addCity", () => {
  it("pide un nombre cuando la entrada está vacía", async () => {
    stubPrompt("   ");
    const config = makeConfig();

    await addCity(config);

    expect(output()).toContain("Ingresá un nombre de ciudad.");
    expect(config.cities).toEqual([]);
  });

  it("avisa cuando la ciudad no existe", async () => {
    stubPrompt("CiudadInexistente");
    stubFetch({});
    const config = makeConfig();

    await addCity(config);

    expect(output()).toContain('No se encontró "CiudadInexistente".');
  });

  it("no duplica una ciudad ya registrada", async () => {
    stubPrompt("Ottawa");
    stubFetch(geocoding(ottawa));
    const config = makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa] });

    await addCity(config);

    expect(output()).toContain("ya está registrada");
    expect(config.cities).toHaveLength(1);
  });

  it("agrega la primera ciudad como default", async () => {
    stubPrompt("Ottawa");
    stubFetch(geocoding(ottawa));
    const config = makeConfig();

    await addCity(config);

    expect(output()).toContain("agregada como ciudad default");
    const persisted = await loadConfig();
    expect(persisted.cities).toEqual([ottawa]);
    expect(persisted.defaultCityKey).toBe(cityKey(ottawa));
  });

  it("agrega una segunda ciudad sin cambiar la default", async () => {
    stubPrompt("Rota");
    stubFetch(geocoding(rota));
    const config = await seed(makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa] }));

    await addCity(config);

    const persisted = await loadConfig();
    expect(persisted.cities).toEqual([ottawa, rota]);
    expect(persisted.defaultCityKey).toBe(cityKey(ottawa));
  });
});
