import { afterEach, describe, expect, it } from "bun:test";
import { searchCity } from "../src/api/geocoding.ts";
import { WeatherError } from "../src/api/http.ts";
import { getCurrentTemperature, getDailyForecast } from "../src/api/weather.ts";

type FetchArgs = Parameters<typeof fetch>;
type RequestInput = FetchArgs[0];

const realFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = realFetch;
});

function stubFetch(body: unknown, status = 200, contentType = "application/json"): void {
  const fake = async () =>
    new Response(typeof body === "string" ? body : JSON.stringify(body), {
      status,
      headers: { "Content-Type": contentType },
    });

  globalThis.fetch = fake as unknown as typeof fetch;
}

describe("searchCity", () => {
  it("construye la URL de geocoding y mapea el primer resultado", async () => {
    let requested = "";
    const fake = async (input: RequestInput) => {
      requested = String(input);
      return Response.json({
        results: [
          {
            name: "Ottawa",
            latitude: 45.41117,
            longitude: -75.69812,
            admin1: "Ontario",
            country_code: "CA",
          },
        ],
      });
    };
    globalThis.fetch = fake as unknown as typeof fetch;

    const city = await searchCity("  Ottawa  ");
    const url = new URL(requested);

    expect(url.searchParams.get("name")).toBe("Ottawa");
    expect(url.searchParams.get("count")).toBe("1");
    expect(url.searchParams.get("language")).toBe("es");
    expect(url.searchParams.get("format")).toBe("json");
    expect(city).toEqual({
      name: "Ottawa",
      latitude: 45.41117,
      longitude: -75.69812,
      admin1: "Ontario",
      countryCode: "CA",
    });
  });

  it("devuelve null cuando no hay resultados", async () => {
    stubFetch({});
    expect(await searchCity("CiudadInexistente")).toBeNull();
  });

  it("rechaza nombres vacíos sin llamar a la API", async () => {
    let calls = 0;
    const fake = async () => {
      calls += 1;
      return Response.json({});
    };
    globalThis.fetch = fake as unknown as typeof fetch;

    await expect(searchCity("   ")).rejects.toThrow(WeatherError);
    expect(calls).toBe(0);
  });

  it("rechaza respuestas con estado HTTP inválido", async () => {
    stubFetch({ error: true }, 500);
    await expect(searchCity("Ottawa")).rejects.toThrow(WeatherError);
  });

  it("rechaza fallas de red", async () => {
    const fake = async (): Promise<Response> => {
      throw new Error("network down");
    };
    globalThis.fetch = fake as unknown as typeof fetch;

    await expect(searchCity("Ottawa")).rejects.toThrow(WeatherError);
  });

  it("rechaza respuestas que no son JSON", async () => {
    stubFetch("no es json", 200, "text/plain");
    await expect(searchCity("Ottawa")).rejects.toThrow(WeatherError);
  });
});

describe("getCurrentTemperature", () => {
  const city = { name: "Ottawa", latitude: 45.41117, longitude: -75.69812 };

  it("pide la temperatura actual en la unidad indicada", async () => {
    let requested = "";
    const fake = async (input: RequestInput) => {
      requested = String(input);
      return Response.json({ current: { temperature_2m: 12.5 } });
    };
    globalThis.fetch = fake as unknown as typeof fetch;

    const temperature = await getCurrentTemperature(city, "fahrenheit");
    const url = new URL(requested);

    expect(url.searchParams.get("latitude")).toBe("45.41117");
    expect(url.searchParams.get("longitude")).toBe("-75.69812");
    expect(url.searchParams.get("current")).toBe("temperature_2m");
    expect(url.searchParams.get("temperature_unit")).toBe("fahrenheit");
    expect(temperature).toBe(12.5);
  });

  it("rechaza respuestas sin temperatura", async () => {
    stubFetch({ current: {} });
    await expect(getCurrentTemperature(city, "celsius")).rejects.toThrow(WeatherError);
  });
});

describe("getDailyForecast", () => {
  const city = { name: "Ottawa", latitude: 45.41117, longitude: -75.69812 };

  it("pide 7 días y mapea máximas y mínimas", async () => {
    let requested = "";
    const fake = async (input: RequestInput) => {
      requested = String(input);
      return Response.json({
        daily: {
          time: ["2026-12-04", "2026-12-05"],
          temperature_2m_max: [12.3, 9.8],
          temperature_2m_min: [3.4, 1.2],
        },
      });
    };
    globalThis.fetch = fake as unknown as typeof fetch;

    const days = await getDailyForecast(city, "fahrenheit");
    const url = new URL(requested);

    expect(url.searchParams.get("daily")).toBe("temperature_2m_max,temperature_2m_min");
    expect(url.searchParams.get("forecast_days")).toBe("7");
    expect(url.searchParams.get("timezone")).toBe("auto");
    expect(url.searchParams.get("temperature_unit")).toBe("fahrenheit");
    expect(days).toEqual([
      { date: "2026-12-04", maxTemperature: 12.3, minTemperature: 3.4 },
      { date: "2026-12-05", maxTemperature: 9.8, minTemperature: 1.2 },
    ]);
  });

  it("rechaza respuestas sin datos diarios", async () => {
    stubFetch({ daily: {} });
    await expect(getDailyForecast(city, "celsius")).rejects.toThrow(WeatherError);
  });

  it("rechaza arreglos desalineados", async () => {
    stubFetch({
      daily: { time: ["2026-12-04"], temperature_2m_max: [12.3], temperature_2m_min: [] },
    });
    await expect(getDailyForecast(city, "celsius")).rejects.toThrow(WeatherError);
  });
});
