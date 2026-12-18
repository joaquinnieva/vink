import { Lock } from 'lucide-react';
import { ErrorMessage, Field, Form, Formik } from 'formik';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Backarrow from '../../components/BackArrow/BackArrow';
import Footer from '../../components/Footer/Footer';
import Loader from '../../components/Loader/Loader';
import Meta from '../../components/Meta/Meta';
import VinkIcon from '../../components/VinkIcon/VinkIcon';
import Visibility from '../../components/Visibility/Visibility';
import {
  ERROR_MSG,
  LOGIN_ACCOUNT,
  REGISTER,
  REGISTERING,
  REGISTER_PAGE
} from '../../data/constants';
import { loginUser, registerUser } from '../../functions/apiService';
import localAuth from '../../functions/localAuth';
import useAuthStore from '../../store/authStore';

function Register() {
  const [visible, setVisible] = useState(false);
  const isVisible = () => {
    setVisible(true);
    if (visible === true) {
      setVisible(false);
    }
  };
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const login = useAuthStore((state) => state.login);
  const registerButton = async (data) => {
    setLoading(true);
    const user = await registerUser(data);
    if (user) {
      const userToLog = await loginUser(data);
      if (userToLog) {
        setLoading(false);
        login(userToLog);
        localAuth('login', {
          token: userToLog.token,
          id: userToLog.id,
          username: userToLog.username,
          image: userToLog.image,
        });
      }
    } else {
      setLoading(false);
      setError(true);
      setTimeout(() => {
        return setError(false);
      }, 3500);
    }
  };
  const regex = new RegExp(/\s/);

  useEffect(() => {
    document.title = 'Vink';
  });
  return (
    <>
      <Meta title="Vink" description="comienza a usar Vink, tu mejor perfil" />
      <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-ink-950 px-4 py-16">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="glow-orb -right-24 top-10 h-72 w-72 bg-secondary-700/70" />
          <div className="glow-orb -left-20 bottom-0 h-80 w-80 bg-vink-600" />
        </div>
        <Link
          to="/home"
          aria-label="Volver a inicio"
          className="absolute left-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-vink-100 transition hover:border-vink-400/40 hover:bg-vink-500/20 hover:text-white sm:left-6 sm:top-6"
        >
          <Backarrow />
        </Link>
        <div className="glass-card relative z-10 w-full max-w-md p-7 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <VinkIcon colour="#ede9fe" height={56} width={300} complete />
            <span className="eyebrow mt-5">Empieza hoy</span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">{REGISTER_PAGE}</h2>
          </div>
          <Formik
            initialValues={{ username: '', password: '' }}
            validate={(values) => {
              const errors = {};
              if (values.username.length < 3) {
                errors.username = '¡Usuario debe contener al menos 3 caracteres!';
              } else if (values.username.length > 15) {
                errors.username = '¡Usuario debe contener menos de 15 caracteres!';
              } else if (regex.test(values.username)) {
                errors.username = '¡Usuario no puede contener espacios!';
              } else if (values.password.length < 6) {
                errors.password = '¡Contraseña debe contener al menos 6 caracteres!';
              }
              return errors;
            }}
            onSubmit={(values) => {
              registerButton(values);
            }}
          >
            {() => (
              <Form className="mt-8 space-y-5">
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="register-username"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-vink-200/55"
                    >
                      Usuario
                    </label>
                    <Field
                      id="register-username"
                      className="field-input"
                      type="text"
                      name="username"
                      placeholder="Elige un usuario"
                      autoComplete="off"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="register-password"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-vink-200/55"
                    >
                      Contraseña
                    </label>
                    <div className="relative">
                      <Field
                        id="register-password"
                        className="field-input pr-12"
                        type={`${visible ? 'text' : 'password'}`}
                        name="password"
                        placeholder="Crea una contraseña"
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
                      {REGISTERING}
                    </button>
                  ) : (
                    <button type="submit" className="btn-primary w-full">
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      {REGISTER}
                    </button>
                  )}
                </div>
                <div className="border-t border-white/10 pt-5 text-center text-sm text-vink-200/55">
                  {LOGIN_ACCOUNT},{' '}
                  <Link
                    className="font-semibold text-vink-300 underline decoration-vink-400/40 underline-offset-4 transition hover:text-secondary-400"
                    to="/login"
                  >
                    inicia sesión aquí
                  </Link>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </section>
      <Footer />
    </>
  );
}

export default Register;
