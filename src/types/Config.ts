import type { City } from "./City.ts";
import type { Unit } from "./Weather.ts";

export interface Config {
  defaultCityKey: string | null;
  cities: City[];
  unit: Unit;
}
