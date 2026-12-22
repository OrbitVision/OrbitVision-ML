import { useEffect, useRef } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import { ecefToGlobe, type EcefPoint, type GlobePoint } from '../utils/calc';

export interface OrbitPath {
  name: string;
  color: string;
  points: EcefPoint[];
}

interface GlobeProps {
  orbits: OrbitPath[];
  width?: number;
  height?: number;
}

export const GlobeComponent: React.FC<GlobeProps> = ({
  orbits,
  width = 800,
  height = 600,
}) => {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;

    // Dla orbit GEO/IGSO (~42 tys. km) kamera musi być dalej (altitude ok. 8-10)
    globe.pointOfView({ lat: 0, lng: 0, altitude: 8 }, 0);

    const controls = globe.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;
  }, []);

  // Przeliczenie punktów ECEF na [lat, lng, alt] dla każdej orbity
  const pathsData = orbits.map((orbit) => ({
    name: orbit.name,
    color: orbit.color,
    coords: orbit.points.map(ecefToGlobe),
  }));

  return (
    <div style={{ width, height }}>
      <Globe
        ref={globeRef}
        width={width}
        height={height}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        showAtmosphere={true}
        atmosphereColor="#4a90d9"
        atmosphereAltitude={0.25}

        pathsData={pathsData}
        pathPoints="coords"
        pathPointLat={(p) => (p as GlobePoint).lat}
        pathPointLng={(p) => (p as GlobePoint).lng}
        pathPointAlt={(p) => (p as GlobePoint).alt}
        pathColor={(path: unknown) => (path as { color: string }).color}
        pathLabel={(path) => (path as { name: string }).name}
        pathStroke={2}
        pathTransitionDuration={0}
      />
    </div>
  );
};