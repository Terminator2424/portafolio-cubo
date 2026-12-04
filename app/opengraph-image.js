import { ImageResponse } from 'next/og';
import { SITE_URL } from '@/lib/site';

export const runtime = 'edge';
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
          alignItems: 'center',
          padding: '0 80px',
          background: 'linear-gradient(135deg, #05010f 0%, #1a0b3d 55%, #3b0a4f 100%)',
          color: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, paddingRight: 40 }}>
          <div style={{ display: 'flex', fontSize: 26, letterSpacing: 10, color: '#67e8f9' }}>PORTAFOLIO</div>
          <div style={{ display: 'flex', fontSize: 80, fontWeight: 700, marginTop: 20, lineHeight: 1.05 }}>Edison Gonzalez</div>
          <div style={{ display: 'flex', fontSize: 30, marginTop: 20, color: '#cbd5e1' }}>
            Ingeniería de Sistemas · Backend · IA · Redes
          </div>
          <div
            style={{
              display: 'flex',
              width: 360,
              height: 6,
              marginTop: 36,
              borderRadius: 6,
              background: 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6)',
            }}
          />
          <div style={{ display: 'flex', fontSize: 26, marginTop: 28, color: '#94a3b8' }}>
            {SITE_URL.replace(/^https?:\/\//, '')}
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', width: 270, flexShrink: 0 }}>
          {NEON.map((c, i) => (
            <div key={i} style={{ display: 'flex', width: 78, height: 78, margin: 6, borderRadius: 14, background: c, opacity: 0.9 }} />
          ))}
        </div>
      </div>
    ),
    size
  );
}