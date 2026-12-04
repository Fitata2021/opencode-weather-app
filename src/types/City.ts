export interface City {
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  countryCode?: string;
}

// Clave estable para identificar ciudades sin depender de un id externo.
export function cityKey(city: City): string {
  return `${city.latitude},${city.longitude}`;
}
