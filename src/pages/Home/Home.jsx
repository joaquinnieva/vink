import { ArrowDown, ArrowRight } from 'lucide-react';
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Blog from '../../components/Blog/Blog';
import FooterHome from '../../components/FooterHome/FooterHome';
import Landing from '../../components/LandingSVG/Landing';
import Meta from '../../components/Meta/Meta';
import Navbar from '../../components/Navbar/Navbar';
import ScrollLink from '../../components/ScrollLink/ScrollLink';
import {
  HOME_DESCRIPTION,
  HOME_SECTION_FEATS,
  HOME_SECTION_FEATS_SUB,
  HOME_TITLE1,
  HOME_TITLE2,
  LEARN_MORE,
  REGISTER,
  VIEW_MORE
} from '../../data/constants';
import { cardsDetails, homeCards } from '../../data/homeCards';
import preview from '../../images/preview.svg';
import useAuthStore from '../../store/authStore';
import './Home.css';

const Home = () => {
  const user = useAuthStore((state) => state.session);

  useEffect(() => {
    document.title = 'Vink';
  }, [user]);
  return (
    <>
      <Meta title="Vink" description="crea tu perfil, crea tu presentación" />
      <main className="relative min-h-screen overflow-hidden bg-ink-950 text-vink-100">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="glow-orb -top-24 left-[8%] h-72 w-72 bg-vink-600" />
          <div className="glow-orb right-[4%] top-28 h-80 w-80 bg-secondary-700/70" />
          <div className="glow-orb bottom-0 left-1/3 h-72 w-72 bg-vink-800/80" />
        </div>

        <Navbar top home />

        {/* landing section */}
        <section className="relative flex min-h-screen items-center overflow-hidden pb-16 pt-28 sm:pt-32">
          <div className="container mx-auto flex flex-col items-center gap-14 px-6 md:flex-row md:gap-10">
            <div className="flex w-full flex-col items-center text-center md:w-1/2 md:items-start md:text-left">
              <span className="eyebrow mb-6">Tu identidad digital</span>
              <h1 className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                {HOME_TITLE1}{' '}
                <span className="bg-linear-to-r from-vink-300 via-secondary-400 to-vink-400 bg-clip-text text-transparent">
                  {HOME_TITLE2}
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-vink-200/70 sm:text-lg">
                {HOME_DESCRIPTION}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <ScrollLink to="feats" className="btn-primary px-6 py-3">
                  {VIEW_MORE}
                  <ArrowDown className="h-4 w-4" />
                </ScrollLink>
                {!user && (
                  <Link to="/register" className="btn-secondary px-6 py-3">
                    {REGISTER}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium uppercase tracking-[0.16em] text-vink-200/45 md:justify-start">
                <span>100% personalizable</span>
                <span className="hidden h-1 w-1 rounded-full bg-vink-400/60 sm:block" />
                <span>Markdown</span>
                <span className="hidden h-1 w-1 rounded-full bg-vink-400/60 sm:block" />
                <span>Enlaces</span>
              </div>
            </div>
            <div className="relative flex w-full justify-center md:w-1/2">
              <div className="absolute inset-8 rounded-full bg-vink-500/20 blur-3xl" aria-hidden="true" />
              <Landing className="relative w-3/4 max-w-md drop-shadow-[0_0_60px_rgba(139,92,246,0.35)] sm:w-2/3 md:w-full md:max-w-xl" />
            </div>
          </div>
        </section>

        {/* card features section */}
        <section id="feats" className="relative py-20 sm:py-28">
          <div className="container mx-auto px-6">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <span className="eyebrow mb-5">{HOME_SECTION_FEATS_SUB}</span>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{HOME_SECTION_FEATS}</h2>
              <div className="mt-7 flex justify-center">
                <a href="user/joaquinnieva" className="btn-secondary px-5 py-2.5 text-sm">
                  Ver ejemplo
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {homeCards.map((card, index) => (
                <div
                  key={index}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-800/60 p-8 transition duration-300 hover:-translate-y-1 hover:border-vink-400/40 hover:bg-ink-800/90 hover:shadow-[0_24px_60px_-30px_rgba(139,92,246,0.65)]"
                >
                  <div
                    className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-vink-500/10 blur-2xl transition group-hover:bg-secondary-500/20"
                    aria-hidden="true"
                  />
                  <div className="relative flex items-center gap-4">
                    <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-vink-400/25 bg-vink-500/15 text-vink-200">
                      {card.svg}
                    </div>
                    <h3 className="text-lg font-semibold text-white">{card.title}</h3>
                  </div>
                  <p className="relative mt-5 grow text-sm leading-relaxed text-vink-200/65 sm:text-base">
                    {card.description}
                  </p>
                  <ScrollLink
                    to={card.id}
                    offset={-90}
                    className="relative mt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-vink-300 transition hover:text-secondary-400"
                  >
                    {LEARN_MORE}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </ScrollLink>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* preview section */}
        <section className="relative py-10 sm:py-16">
          <div className="container mx-auto px-6">
            <div className="glass-card flex flex-col items-center gap-10 overflow-hidden p-8 sm:p-12 lg:flex-row lg:justify-between">
              <div className="absolute -left-20 -top-20 h-56 w-56 rounded-full bg-vink-600/20 blur-3xl" aria-hidden="true" />
              <div className="relative max-w-md text-center lg:text-left">
                <span className="eyebrow mb-4">Vista previa</span>
                <h2 className="text-2xl font-bold text-white sm:text-3xl">Esquema de un perfil en Vink</h2>
                <p className="mt-4 text-sm leading-relaxed text-vink-200/65 sm:text-base">
                  Portada, foto, nombre, descripción en Markdown y tus enlaces. Todo en una página pensada para ti.
                </p>
              </div>
              <img
                src={preview}
                className="relative w-2/3 max-w-xs drop-shadow-[0_24px_50px_rgba(139,92,246,0.35)] sm:max-w-sm"
                alt="Vista previa de un perfil de Vink"
              />
            </div>
          </div>
        </section>

        {/* card detail section */}
        <section className="relative py-16 sm:py-24">
          <div className="container mx-auto max-w-5xl space-y-6 px-6">
            {cardsDetails.map((card, index) => (
              <article
                key={index}
                id={card.id}
                className="glass-card grid gap-6 p-8 sm:p-10 md:grid-cols-[0.8fr_1.2fr] md:items-start"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-vink-400/25 bg-vink-500/10 text-sm font-bold text-vink-200">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h2 className="mt-4 text-2xl font-bold text-white">{card.title}</h2>
                </div>
                <p className="text-base leading-relaxed text-vink-200/70 md:border-l md:border-vink-400/20 md:pl-8">
                  {card.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* blog section */}
        <section className="relative py-16 sm:py-24">
          <div className="container mx-auto max-w-4xl px-6">
            <Blog />
          </div>
        </section>
        <FooterHome />
      </main>
    </>
  );
};

export default Home;
