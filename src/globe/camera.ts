export function parseCamera(raw: string | null) {
  const fields = raw?.split(",");
  if (
    fields?.length !== 3 ||
    !fields.every((field) => /^-?(?:\d+\.?\d*|\.\d+)$/.test(field.trim()))
  )
    return;
  const [lat, lng, altitude] = fields.map(Number);
  // globe.gl limits camera distance to 100 radii, including the globe itself.
  if (
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    altitude > 0 &&
    altitude <= 99
  )
    return { lat, lng, altitude };
}

type Location = { lat: number; lng: number };

export function eventCamera({ lat, lng }: Location, altitude: number) {
  return { lat, lng, altitude: Math.min(altitude, 3) };
}

export function formatCamera({
  lat,
  lng,
  altitude,
}: Location & { altitude: number }) {
  // Keep tiny coordinates in decimal notation for parseCamera.
  return [lat, lng, altitude].map((value) => value.toFixed(6)).join(",");
}
