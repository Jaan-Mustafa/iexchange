export function withoutListingLocation<T extends Record<string, unknown>>(
  row: T,
): Omit<T, "lat" | "lng" | "latitude" | "longitude" | "geohash" | "locationPrecision" | "locationUpdatedAt"> {
  const {
    lat: _lat,
    lng: _lng,
    latitude: _latitude,
    longitude: _longitude,
    geohash: _geohash,
    locationPrecision: _locationPrecision,
    locationUpdatedAt: _locationUpdatedAt,
    ...rest
  } = row;

  return rest;
}
