export class WeatherError extends Error {}

export async function request<T>(url: URL): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new WeatherError("No se pudo conectar con Open-Meteo. Revisá tu conexión.");
  }

  if (!response.ok) {
    throw new WeatherError(`Open-Meteo respondió con error ${response.status}.`);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new WeatherError("La respuesta de Open-Meteo no es válida.");
  }
}
