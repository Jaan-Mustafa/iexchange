import { DISTANCE_RADII_KM } from "@iexchange/shared";

const STORAGE_KEY = "iexchange_location";
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

export type SavedLocation = {
  lat: number;
  lng: number;
  geohash: string;
  label: string;
  radiusKm: number;
  savedAt: number;
  expiresAt: number;
};

const BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz";

function encodeGeohash(lat: number, lng: number, precision = 6): string {
  let minLat = -90;
  let maxLat = 90;
  let minLng = -180;
  let maxLng = 180;
  let hash = "";
  let bit = 0;
  let ch = 0;
  let even = true;

  while (hash.length < precision) {
    if (even) {
      const mid = (minLng + maxLng) / 2;
      if (lng >= mid) {
        ch = (ch << 1) + 1;
        minLng = mid;
      } else {
        ch <<= 1;
        maxLng = mid;
      }
    } else {
      const mid = (minLat + maxLat) / 2;
      if (lat >= mid) {
        ch = (ch << 1) + 1;
        minLat = mid;
      } else {
        ch <<= 1;
        maxLat = mid;
      }
    }
    even = !even;
    if (++bit === 5) {
      hash += BASE32[ch];
      bit = 0;
      ch = 0;
    }
  }
  return hash;
}

function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

function validRadius(value: number): boolean {
  return (DISTANCE_RADII_KM as readonly number[]).includes(value);
}

export function loadSavedLocation(): SavedLocation | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedLocation;
    if (
      typeof parsed?.lat !== "number" ||
      typeof parsed?.lng !== "number" ||
      !validRadius(parsed.radiusKm) ||
      typeof parsed.expiresAt !== "number"
    ) {
      clearSavedLocation();
      return null;
    }
    if (parsed.expiresAt < Date.now()) {
      clearSavedLocation();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocation(
  lat: number,
  lng: number,
  radiusKm: number,
): SavedLocation {
  const now = Date.now();
  const saved: SavedLocation = {
    lat: roundCoord(lat),
    lng: roundCoord(lng),
    geohash: encodeGeohash(lat, lng, 6),
    label: "Current location",
    radiusKm: validRadius(radiusKm) ? radiusKm : 25,
    savedAt: now,
    expiresAt: now + MAX_AGE_MS,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  return saved;
}

export function clearSavedLocation(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}
