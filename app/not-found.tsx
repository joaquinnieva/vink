import type { Metadata } from 'next';
import Link from 'next/link';
import { HOME } from '@/src/data/constants';
import './not-found.css';

export const metadata: Metadata = {
  title: '404 - Vink',
  description: 'Página no encontrada',
};

export default function NotFound() {
  return (
    <div className="container-404 relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-ink-950 px-6 py-20">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="glow-orb left-[10%] top-[15%] h-72 w-72 bg-vink-600" />
        <div className="glow-orb bottom-[10%] right-[10%] h-80 w-80 bg-secondary-700/70" />
      </div>
      <div className="glass-card relative z-10 w-full max-w-lg px-8 py-12 text-center sm:px-14">
        <span className="eyebrow">Error 404</span>
        <h1 className="mt-5 bg-linear-to-b from-vink-200 via-vink-400 to-secondary-500 bg-clip-text text-8xl font-black tracking-tighter text-transparent sm:text-9xl">
          404
        </h1>
        <h2 className="mt-3 text-2xl font-bold text-white md:text-3xl">
          <span className="text-secondary-400">Upss!</span> Página no encontrada
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-vink-200/65 md:text-base">
          Ha ocurrido un error y no se encuentra información por aquí...
        </p>
        <Link href="/" className="btn-primary mt-8 px-7">
          {HOME}
        </Link>
      </div>
    </div>
  );
}
