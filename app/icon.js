import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #22d3ee, #a78bfa, #f472b6)',
          borderRadius: 16,
          color: '#05010f',
          fontSize: 34,
          fontWeight: 800,
        }}
      >
        EG
      </div>
    ),
    size
  );
}