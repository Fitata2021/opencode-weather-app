import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { rm } from "node:fs/promises";
import { getAllWeather } from "../../src/actions/getAllWeather.ts";
import { configPath } from "../../src/storage/configStorage.ts";
import type { City } from "../../src/types/City.ts";
import { cityKey } from "../../src/types/City.ts";
import type { Config } from "../../src/types/Config.ts";
import { testHome } from "../setup.ts";

const ottawa: City = { name: "Ottawa", latitude: 45.4, longitude: -75.7, admin1: "Ontario", countryCode: "CA" };
const rota: City = { name: "Rota", latitude: 36.6, longitude: -6.4 };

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
});

afterEach(() => {
  globalThis.fetch = realFetch;
  console.log = realLog;
});

function stubFetchSequence(payloads: unknown[]): void {
  let index = 0;
  const fake = async () => Response.json(payloads[index++]);
  globalThis.fetch = fake as unknown as typeof fetch;
}

function makeConfig(overrides: Partial<Config> = {}): Config {
  return { defaultCityKey: null, cities: [], unit: "celsius", ...overrides };
}

function output(): string {
  return logs.join("\n");
}

describe("getAllWeather", () => {
  it("avisa cuando no hay ciudades registradas", async () => {
    await getAllWeather(makeConfig());
    expect(output()).toContain("Todavía no hay ciudades registradas.");
  });

  it("muestra la temperatura de cada ciudad", async () => {
    stubFetchSequence([{ current: { temperature_2m: 10 } }, { current: { temperature_2m: 20 } }]);
    const config = makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa, rota] });

    await getAllWeather(config);

    expect(output()).toContain("10.0 °C");
    expect(output()).toContain("20.0 °C");
  });

  it("sigue con las demás ciudades cuando una falla", async () => {
    let calls = 0;
    const fake = async () => {
      calls += 1;
      if (calls === 1) throw new Error("offline");
      return Response.json({ current: { temperature_2m: 20 } });
    };
    globalThis.fetch = fake as unknown as typeof fetch;
    const config = makeConfig({ defaultCityKey: cityKey(ottawa), cities: [ottawa, rota] });

    await getAllWeather(config);

    expect(output()).toContain("Ottawa (Ontario, CA): No se pudo conectar");
    expect(output()).toContain("20.0 °C");
  });
});
