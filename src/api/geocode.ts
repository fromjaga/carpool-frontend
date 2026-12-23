import type { Coordinates, Place } from './types';

import { fetchWithTimeout } from '@/lib/fetchWithTimeout';

// OpenStreetMap Nominatim: хаягаар хайх, цэгээс нэр гаргах.
// Ашиглалтын нөхцөл: секундэд 1-ээс ихгүй хүсэлт, тодорхой User-Agent, OSM attribution.
const BASE = 'https://nominatim.openstreetmap.org';
const HEADERS = { 'User-Agent': 'Zamdaa/0.1', Accept: 'application/json' };
const MIN_INTERVAL_MS = 1100;

let queue: Promise<unknown> = Promise.resolve();
let last = 0;

/** Бүх Nominatim хүсэлтийг дараалуулж, хооронд нь ≥1.1 секунд хүлээнэ. */
function throttled<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = last + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    return fn();
  });
  queue = run.catch(() => undefined);
  return run;
}

async function getJson<T>(path: string, params: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams({ format: 'jsonv2', 'accept-language': 'mn', ...params });
  const res = await throttled(() => fetchWithTimeout(`${BASE}${path}?${qs}`, { headers: HEADERS }));
  if (!res.ok) throw new Error(`Хаяг хайлт амжилтгүй (${res.status})`);
  return (await res.json()) as T;
}

interface NominatimPlace {
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  address?: Record<string, string>;
}

/** Урт display_name-ээс богино, уншигдахуйц нэр. */
function shortName(p: NominatimPlace): string {
  const a = p.address ?? {};
  const street = [a.road, a.house_number].filter(Boolean).join(' ');
  return (
    p.name ||
    street ||
    a.neighbourhood ||
    a.suburb ||
    a.city_district ||
    p.display_name.split(',').slice(0, 2).join(',').trim()
  );
}

const toPlace = (p: NominatimPlace): Place & { detail: string } => ({
  name: shortName(p),
  detail: p.display_name,
  coordinates: { latitude: Number(p.lat), longitude: Number(p.lon) },
});

export type SearchResult = Place & { detail: string };

/** Хаягаар хайх (Монгол дотор, Улаанбаатарыг түрүүлж). */
export async function searchPlaces(query: string, near?: Coordinates): Promise<SearchResult[]> {
  const params: Record<string, string> = {
    q: query,
    countrycodes: 'mn',
    limit: '6',
    addressdetails: '1',
  };
  if (near) {
    const d = 0.25;
    params.viewbox = [
      near.longitude - d,
      near.latitude + d,
      near.longitude + d,
      near.latitude - d,
    ].join(',');
  }
  const results = await getJson<NominatimPlace[]>('/search', params);
  return results.map(toPlace);
}

/** Цэгийн ойролцоох хаягийн нэр. */
export async function reverseGeocode(c: Coordinates): Promise<string | null> {
  const result = await getJson<NominatimPlace & { error?: string }>('/reverse', {
    lat: String(c.latitude),
    lon: String(c.longitude),
    zoom: '17',
    addressdetails: '1',
  });
  return result.error ? null : shortName(result);
}
