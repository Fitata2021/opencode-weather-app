export type Unit = "celsius" | "fahrenheit";

export interface DailyForecast {
  date: string;
  maxTemperature: number;
  minTemperature: number;
}
