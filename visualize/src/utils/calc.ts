const EARTH_RADIUS_KM = 6371;

export interface EcefPoint {
    x: number;
    y: number;
    z: number;
}

export interface GlobePoint {
    lat: number;
    lng: number;
    alt: number;
}

export function ecefToGlobe({ x, y, z }: EcefPoint): GlobePoint {
    const r = Math.sqrt(x * x + y * y + z * z);
    const lat = (Math.asin(z / r) * 180) / Math.PI;
    const lng = (Math.atan2(y, x) * 180) / Math.PI;
    const alt = (r - EARTH_RADIUS_KM) / EARTH_RADIUS_KM;

    return { lat, lng, alt };
}