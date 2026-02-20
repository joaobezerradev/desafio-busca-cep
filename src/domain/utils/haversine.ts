const RADIUS_EARTH_KM = 6371;
export function haversineKm(
    latitude1: number,
    longitude1: number,
    latitude2: number,
    longitude2: number,
): number {
    const deltaLatitude = ((latitude2 - latitude1) * Math.PI) / 180;
    const deltaLongitude = ((longitude2 - longitude1) * Math.PI) / 180;
    const a =
        Math.sin(deltaLatitude / 2) ** 2 +
        Math.cos((latitude1 * Math.PI) / 180) *
        Math.cos((latitude2 * Math.PI) / 180) *
        Math.sin(deltaLongitude / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return RADIUS_EARTH_KM * c;
}
