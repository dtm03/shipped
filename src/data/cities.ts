export type Country = 'DE' | 'AT' | 'CH' | 'LI'
export type City = { name: string; country: Country; lat: number; lon: number }

export const CITIES: City[] = [
  { name: 'Wien', country: 'AT', lat: 48.2082, lon: 16.3738 },
  { name: 'Graz', country: 'AT', lat: 47.0707, lon: 15.4395 },
  { name: 'Linz', country: 'AT', lat: 48.3069, lon: 14.2858 },
  { name: 'Salzburg', country: 'AT', lat: 47.8095, lon: 13.055 },
  { name: 'Innsbruck', country: 'AT', lat: 47.2692, lon: 11.4041 },
  { name: 'Klagenfurt', country: 'AT', lat: 46.6247, lon: 14.3053 },
  { name: 'Bregenz', country: 'AT', lat: 47.5031, lon: 9.7471 },
  { name: 'St. Pölten', country: 'AT', lat: 48.2047, lon: 15.6256 },
  { name: 'Berlin', country: 'DE', lat: 52.52, lon: 13.405 },
  { name: 'Hamburg', country: 'DE', lat: 53.5511, lon: 9.9937 },
  { name: 'München', country: 'DE', lat: 48.1351, lon: 11.582 },
  { name: 'Köln', country: 'DE', lat: 50.9375, lon: 6.9603 },
  { name: 'Frankfurt am Main', country: 'DE', lat: 50.1109, lon: 8.6821 },
  { name: 'Stuttgart', country: 'DE', lat: 48.7758, lon: 9.1829 },
  { name: 'Düsseldorf', country: 'DE', lat: 51.2277, lon: 6.7735 },
  { name: 'Leipzig', country: 'DE', lat: 51.3397, lon: 12.3731 },
  { name: 'Dresden', country: 'DE', lat: 51.0504, lon: 13.7373 },
  { name: 'Hannover', country: 'DE', lat: 52.3759, lon: 9.732 },
  { name: 'Nürnberg', country: 'DE', lat: 49.4521, lon: 11.0767 },
  { name: 'Bremen', country: 'DE', lat: 53.0793, lon: 8.8017 },
  { name: 'Dortmund', country: 'DE', lat: 51.5136, lon: 7.4653 },
  { name: 'Freiburg', country: 'DE', lat: 47.999, lon: 7.8421 },
  { name: 'Augsburg', country: 'DE', lat: 48.3705, lon: 10.8978 },
  { name: 'Regensburg', country: 'DE', lat: 49.0134, lon: 12.1016 },
  { name: 'Mannheim', country: 'DE', lat: 49.4875, lon: 8.466 },
  { name: 'Kiel', country: 'DE', lat: 54.3233, lon: 10.1228 },
  { name: 'Zürich', country: 'CH', lat: 47.3769, lon: 8.5417 },
  { name: 'Basel', country: 'CH', lat: 47.5596, lon: 7.5886 },
  { name: 'Bern', country: 'CH', lat: 46.948, lon: 7.4474 },
  { name: 'Genf', country: 'CH', lat: 46.2044, lon: 6.1432 },
  { name: 'Lausanne', country: 'CH', lat: 46.5197, lon: 6.6323 },
  { name: 'Luzern', country: 'CH', lat: 47.0502, lon: 8.3093 },
  { name: 'St. Gallen', country: 'CH', lat: 47.4245, lon: 9.3767 },
  { name: 'Lugano', country: 'CH', lat: 46.0037, lon: 8.9511 },
  { name: 'Vaduz', country: 'LI', lat: 47.141, lon: 9.5209 },
]

const norm = (s: string) =>
  s.trim().toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')

export function findCity(name: string): City | undefined {
  const n = norm(name)
  if (!n) return undefined
  return CITIES.find((c) => norm(c.name) === n || norm(c.name).startsWith(n + ' '))
}

export function roadDistanceKm(a: City, b: City) {
  const R = 6371
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  // Luftlinie × Umwegfaktor Straße
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.28)
}
