const AREAS: Record<string, [number, number]> = {
  "sp road": [12.9698, 77.5713],
  koramangala: [12.9352, 77.6245],
  "hsr layout": [12.9121, 77.6446],
  hsr: [12.9121, 77.6446],
  indiranagar: [12.9719, 77.6412],
  whitefield: [12.9698, 77.75],
  jayanagar: [12.9308, 77.5838],
  rajajinagar: [12.9916, 77.5522],
  bellandur: [12.926, 77.6767],
  "btm layout": [12.9166, 77.6101],
  btm: [12.9166, 77.6101],
  marathahalli: [12.9569, 77.7011],
  "electronic city": [12.8452, 77.6602],
  "jp nagar": [12.9063, 77.5857],
  banashankari: [12.9255, 77.5468],
  malleshwaram: [13.0031, 77.5643],
  yelahanka: [13.1007, 77.5963],
  hebbal: [13.0358, 77.597],
  "sarjapur road": [12.901, 77.687],
  sarjapur: [12.901, 77.687],
  kammanahalli: [13.0068, 77.6355],
  "kalyan nagar": [13.028, 77.64],
  domlur: [12.9609, 77.6387],
  "cv raman nagar": [12.9857, 77.6633],
  "rt nagar": [13.0241, 77.5946],
  vijayanagar: [12.9719, 77.5301],
  basavanagudi: [12.9422, 77.5738],
  "mg road": [12.9756, 77.6068],
  "brigade road": [12.9716, 77.607],
  "commercial street": [12.9828, 77.6087],
  hennur: [13.0333, 77.6333],
  hoodi: [12.991, 77.715],
  "kr puram": [13.0075, 77.696],
  bommanahalli: [12.9, 77.62],
  "bannerghatta road": [12.89, 77.597],
  hulimavu: [12.875, 77.6],
  arekere: [12.885, 77.61],
};

const BANGALORE_CENTER: [number, number] = [12.9716, 77.5946];
const BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function encodeGeohash(
  latitude: number,
  longitude: number,
  precision = 6,
): string {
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
      if (longitude >= mid) {
        ch = (ch << 1) + 1;
        minLng = mid;
      } else {
        ch <<= 1;
        maxLng = mid;
      }
    } else {
      const mid = (minLat + maxLat) / 2;
      if (latitude >= mid) {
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

export function geocodeArea(
  area: string | null | undefined,
  city: string | null | undefined,
): {
  latitude: number;
  longitude: number;
  geohash: string;
  locationPrecision: "area" | "city";
} {
  const haystack = normalize(`${area ?? ""} ${city ?? ""}`);
  const match = Object.keys(AREAS)
    .sort((a, b) => b.length - a.length)
    .find((key) => haystack.includes(key));

  const [latitude, longitude] = match
    ? AREAS[match]
    : BANGALORE_CENTER;

  return {
    latitude,
    longitude,
    geohash: encodeGeohash(latitude, longitude, 6),
    locationPrecision: match ? "area" : "city",
  };
}
