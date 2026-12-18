import Link from 'next/link';
import React from 'react';
import { IMG_JN } from '../../data/constants';

function Blog() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <article className="glass-card overflow-hidden p-8 sm:p-10">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-secondary-600/15 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-vink-400/25 bg-vink-500/10 px-3 py-1 text-[11px] font-semibold tracking-[0.2em] text-vink-200">
              BLOG
            </span>
            <span className="text-xs uppercase tracking-[0.16em] text-vink-200/40">Actualización del proyecto</span>
          </div>
          <h2 className="mt-5 text-2xl font-bold text-white sm:text-3xl">Proyecto Vink en fase BETA</h2>
          <p className="mt-4 text-sm leading-relaxed text-vink-200/70 sm:text-base">
            Hola, gracias por leer mi publicación y el interés, el despliegue de la aplicacion esta en fase beta, esto
            significa que puede haber errores en funcionamiento o vistas, cualquier cosa se puede reportar en mis redes
            profesionales, que hay en mi perfil de Vink o en el footer de esta landing page.
            <br />
            Próximo feature: iniciar sesión con Google
            <br />
            P.D. Para ver mi perfil dale click a mi nombre aca abajo...
          </p>
          <Link
            href="/user/joaquinnieva"
            className="mt-8 inline-flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3 pr-5 transition hover:border-vink-400/40 hover:bg-vink-500/10"
          >
            <img
              alt="Joaquín Nieva"
              src={IMG_JN}
              className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-vink-400/40"
            />
            <span className="flex flex-col">
              <span className="text-sm font-semibold text-white sm:text-base">Joaquín Nieva</span>
              <span className="mt-0.5 text-xs tracking-widest text-vink-200/45">Desarrollador web</span>
            </span>
          </Link>
        </div>
      </article>
    </div>
  );
}

export default Blog;
