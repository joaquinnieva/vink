'use client';

import { Lock } from 'lucide-react';
import { ErrorMessage, Field, Form, Formik } from 'formik';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Backarrow from '@/src/components/BackArrow/BackArrow';
import Footer from '@/src/components/Footer/Footer';
import Loader from '@/src/components/Loader/Loader';
import VinkIcon from '@/src/components/VinkIcon/VinkIcon';
import Visibility from '@/src/components/Visibility/Visibility';
import {
  CREATE_ACCOUNT,
  ERROR_MSG,
  LOGGING_IN,
  LOGIN,
  LOGIN_PAGE,
  REGISTER,
} from '@/src/data/constants';
import { loginUser } from '@/src/functions/apiService';
import localAuth from '@/src/functions/localAuth';
import useAuthStore from '@/src/store/authStore';
import type { LoginCredentials } from '@/src/types/user';

export default function LoginPage() {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    if (session && session.username) {
      router.replace(`/${session.username}`);
    }
  }, [session, router]);

  const isVisible = () => {
    setVisible((prev) => !prev);
  };

  const loginButton = async (data: LoginCredentials) => {
    setLoading(true);
    const user = await loginUser(data);
    if (user) {
      setLoading(false);
      login(user);
      localAuth('login', { token: user.token, id: user.id, username: user.username, image: user.image });
      router.replace(`/${user.username}`);
    } else {
      setLoading(false);
      setError(true);
      setTimeout(() => {
        setError(false);
      }, 3500);
    }
  };

  if (session && session.username) {
    return null;
  }

  return (
    <div className="relative flex min-h-svh w-full flex-col overflow-hidden bg-ink-950">
      <section className="relative mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="glow-orb -left-24 top-10 h-72 w-72 bg-vink-600" />
          <div className="glow-orb -right-20 bottom-0 h-80 w-80 bg-secondary-700/70" />
        </div>
        <Link
          href="/"
          aria-label="Volver a inicio"
          className="absolute left-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-vink-100 transition hover:border-vink-400/40 hover:bg-vink-500/20 hover:text-white sm:left-6 sm:top-6"
        >
          <Backarrow />
        </Link>
        <div className="glass-card relative z-10 w-full max-w-md p-7 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <VinkIcon colour="#ede9fe" height={56} width={300} complete />
            <span className="eyebrow mt-5">Hola de nuevo</span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">{LOGIN_PAGE}</h2>
          </div>
          <Formik<LoginCredentials>
            initialValues={{ username: '', password: '' }}
            validate={(values) => {
              const errors: Partial<LoginCredentials> = {};
              if (values.username.length < 3) {
                errors.username = '¡Usuario debe contener al menos 3 caracteres!';
              } else if (values.password.length < 6) {
                errors.password = '¡Contraseña debe contener al menos 6 caracteres!';
              }
              return errors;
            }}
            onSubmit={(values) => {
              loginButton(values);
            }}
          >
            {() => (
              <Form className="mt-8 space-y-5">
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-username"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-vink-200/55"
                    >
                      Usuario
                    </label>
                    <Field
                      id="login-username"
                      className="field-input"
                      type="text"
                      name="username"
                      placeholder="Tu usuario"
                      autoComplete="off"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-vink-200/55"
                    >
                      Contraseña
                    </label>
                    <div className="relative">
                      <Field
                        id="login-password"
                        className="field-input pr-12"
                        type={`${visible ? 'text' : 'password'}`}
                        name="password"
                        placeholder="Tu contraseña"
                      />
                      <button
                        type="button"
                        onClick={isVisible}
                        aria-label="Mostrar u ocultar contraseña"
                        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-vink-200/55 transition hover:text-white"
                      >
                        {visible ? <Visibility visible /> : <Visibility />}
                      </button>
                    </div>
                  </div>
                  {error && (
                    <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                      {ERROR_MSG}
                    </div>
                  )}
                  <ErrorMessage name="username">
                    {(msg) => (
                      <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                        {msg}
                      </div>
                    )}
                  </ErrorMessage>
                  <ErrorMessage name="password">
                    {(msg) => (
                      <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                        {msg}
                      </div>
                    )}
                  </ErrorMessage>
                </div>
                <div>
                  {loading ? (
                    <button type="button" className="btn-primary w-full opacity-80" disabled>
                      <Loader className="h-5 w-5" />
                      {LOGGING_IN}
                    </button>
                  ) : (
                    <button type="submit" className="btn-primary w-full">
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      {LOGIN}
                    </button>
                  )}
                </div>
                <div className="border-t border-white/10 pt-5 text-center text-sm text-vink-200/55">
                  {CREATE_ACCOUNT}{' '}
                  <Link
                    className="font-semibold text-vink-300 underline decoration-vink-400/40 underline-offset-4 transition hover:text-secondary-400"
                    href="/register"
                  >
                    {REGISTER}
                  </Link>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </section>
      <Footer />
    </div>
  );
}
