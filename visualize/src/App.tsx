import { useEffect, useMemo, useState } from 'react';
import { GlobeComponent, type OrbitPath } from './components/Globe';
import './App.css';

// Generator przykładowej orbity (GEO/IGSO ~42 164 km) + sztuczny błąd do testów
function generateMockOrbits(errorScale: number): OrbitPath[] {
  const radius = 42164; // km
  const inclination = (55 * Math.PI) / 180; // 55 stopni nachylenia
  const steps = 120;

  const sgp4Points = [];
  const correctedPoints = [];

  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * 2 * Math.PI;

    // Bazowa pozycja na orbicie (ECEF w uproszczeniu)
    const x = radius * Math.cos(theta);
    const y = radius * Math.sin(theta) * Math.cos(inclination);
    const z = radius * Math.sin(theta) * Math.sin(inclination);

    // Symulowany błąd rzędu ~5-10 km rosnący wzdłuż orbity
    const errX = 4 * Math.sin(theta * 2);
    const errY = 6 * Math.cos(theta);
    const errZ = 3 * Math.sin(theta);

    sgp4Points.push({
      x: x + errX * errorScale,
      y: y + errY * errorScale,
      z: z + errZ * errorScale,
    });

    correctedPoints.push({ x, y, z });
  }

  return [
    { name: 'SGP4 (surowa)', color: '#ff4d4f', points: sgp4Points },
    { name: 'Model (skorygowana)', color: '#52c41a', points: correctedPoints },
  ];
}

function App() {
  const [errorScale, setErrorScale] = useState(200);
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  // Responsywny rozmiar przy zmianie wielkości okna
  useEffect(() => {
    const handleResize = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const orbits = useMemo(() => generateMockOrbits(errorScale), [errorScale]);

  return (
    <div className="app" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Prosty panel sterowania nałożony na globus */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          zIndex: 10,
          background: 'rgba(15, 23, 42, 0.85)',
          color: '#fff',
          padding: '12px 16px',
          borderRadius: 8,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ marginBottom: 8, fontWeight: 600 }}>
          Skala błędu: x{errorScale}
        </div>
        <input
          type="range"
          min={1}
          max={500}
          value={errorScale}
          onChange={(e) => setErrorScale(Number(e.target.value))}
        />
        <div style={{ marginTop: 8, fontSize: 12, display: 'flex', gap: 12 }}>
          <span style={{ color: '#ff4d4f' }}>● SGP4</span>
          <span style={{ color: '#52c41a' }}>● Model</span>
        </div>
      </div>

      <GlobeComponent orbits={orbits} width={size.width} height={size.height} />
    </div>
  );
}

export default App;