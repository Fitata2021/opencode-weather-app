export type Unit = "celsius" | "fahrenheit";

export interface City {
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  countryCode?: string;
}

export interface Config {
  defaultCityKey: string | null;
  cities: City[];
  unit: Unit;
}

export interface DailyForecast {
  date: string;
  maxTemperature: number;
  minTemperature: number;
}

// Clave estable para identificar ciudades sin depender de un id externo.
export function cityKey(city: City): string {
  return `${city.latitude},${city.longitude}`;
}
