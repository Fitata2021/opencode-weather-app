import { afterEach, describe, expect, it } from "bun:test";
import { request, WeatherError } from "../../src/api/http.ts";

const realFetch = globalThis.fetch;
const url = new URL("https://api.open-meteo.com/v1/forecast");

afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("request", () => {
  it("devuelve el cuerpo JSON tipado", async () => {
    const fake = async () => Response.json({ current: { temperature_2m: 12.5 } });
    globalThis.fetch = fake as unknown as typeof fetch;

    const data = await request<{ current: { temperature_2m: number } }>(url);

    expect(data.current.temperature_2m).toBe(12.5);
  });

  it("informa el estado HTTP cuando la respuesta no es exitosa", async () => {
    const fake = async () => new Response("boom", { status: 503 });
    globalThis.fetch = fake as unknown as typeof fetch;

    await expect(request(url)).rejects.toThrow(WeatherError);
    await expect(request(url)).rejects.toThrow("503");
  });

  it("rechaza respuestas que no son JSON", async () => {
    const fake = async () =>
      new Response("no es json", { status: 200, headers: { "Content-Type": "text/plain" } });
    globalThis.fetch = fake as unknown as typeof fetch;

    await expect(request(url)).rejects.toThrow(WeatherError);
  });

  it("rechaza fallas de red con un mensaje de conexión", async () => {
    const fake = async (): Promise<Response> => {
      throw new Error("offline");
    };
    globalThis.fetch = fake as unknown as typeof fetch;

    await expect(request(url)).rejects.toThrow(WeatherError);
    await expect(request(url)).rejects.toThrow("conectar");
  });
});
