import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#05010f] px-6 text-center">
      <p className="font-mono text-xs tracking-[0.4em] text-cyan-300/80">404</p>
      <h1 className="gradient-text text-4xl font-bold md:text-6xl">Esta página no existe</h1>
      <Link href="/" className="btn-neon">Volver al inicio</Link>
    </div>
  );
}