export const runtime = 'edge';
import { ImageResponse } from 'next/og';

export const alt = 'Portafolio de Edison Gonzalez';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const NEON = ['#22d3ee', '#e879f9', '#a3e635', '#fb923c', '#818cf8', '#fb7185', '#2dd4bf', '#facc15', '#60a5fa'];

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: 'linear-gradient(135deg, #05010f 0%, #1a0b3d 55%, #3b0a4f 100%)',
          color: '#ffffff',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', fontSize: 28, letterSpacing: 10, color: '#67e8f9' }}>PORTAFOLIO</div>
        <div style={{ display: 'flex', fontSize: 104, fontWeight: 800, marginTop: 24 }}>Edison Gonzalez</div>
        <div style={{ display: 'flex', fontSize: 38, marginTop: 20, color: '#cbd5e1' }}>
          Ingeniería de Sistemas · Backend · IA · Redes
        </div>
        <div style={{ display: 'flex', width: 360, height: 6, marginTop: 40, borderRadius: 6, background: 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6)' }} />
        <div style={{ display: 'flex', flexWrap: 'wrap', width: 300, position: 'absolute', right: 80, top: 165 }}>
          {NEON.map((c, i) => (
            <div key={i} style={{ display: 'flex', width: 90, height: 90, margin: 5, borderRadius: 14, background: c, opacity: 0.9 }} />
          ))}
        </div>
      </div>
    ),
    size
  );
}