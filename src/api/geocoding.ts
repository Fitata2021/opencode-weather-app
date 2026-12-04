import type { City } from "../types/City.ts";
import { request, WeatherError } from "./http.ts";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

interface GeocodingResult {
  name?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  admin1?: unknown;
  country_code?: unknown;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

export async function searchCity(name: string): Promise<City | null> {
  const query = name.trim();
  if (!query) {
    throw new WeatherError("Ingresá el nombre de una ciudad.");
  }

  const url = new URL(GEOCODING_URL);
  url.searchParams.set("name", query);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "es");
  url.searchParams.set("format", "json");

  const data = await request<GeocodingResponse>(url);
  const result = data.results?.[0];
  if (!result) return null;

  if (
    typeof result.name !== "string" ||
    typeof result.latitude !== "number" ||
    typeof result.longitude !== "number"
  ) {
    throw new WeatherError("Open-Meteo devolvió una ciudad inválida.");
  }

  return {
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    admin1: typeof result.admin1 === "string" ? result.admin1 : undefined,
    countryCode: typeof result.country_code === "string" ? result.country_code : undefined,
  };
}
