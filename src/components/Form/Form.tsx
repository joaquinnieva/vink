'use client';

/* eslint-disable react-hooks/exhaustive-deps */
import { Field, FieldArray, Form, Formik } from 'formik';
import { ListBox, Select } from '@heroui/react';
import {
  AlertCircle,
  Check,
  GripVertical,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FocusEvent,
} from 'react';
import {
  ADD_LINK,
  BG_COLOR,
  BUTTON,
  MY_LINK,
  SAMPLE_BG,
  SAMPLE_IMAGE,
  SAVE_PROFILE,
  TEXT_COLOR,
  USER_BG,
  USER_COLOR,
  USER_DESC,
  USER_LINK,
  USER_NAME,
  USER_PHOTO,
} from '../../data/constants';
import { editUser, getLinkMetadata } from '../../functions/apiService';
import { toBase64 } from '../../functions/fileToBlob';
import localAuth from '../../functions/localAuth';
import { prepareData } from '../../functions/prepareData';
import { getProfileTheme } from '../../functions/profileTheme';
import useAuthStore from '../../store/authStore';
import type {
  AuthSession,
  UserLink,
  UserOptions,
  UserProfile,
  UserUpdatePayload,
} from '../../types/user';
import Loader from '../Loader/Loader';

interface FormEditProps {
  data: UserProfile;
  onCancel: () => void;
  onSaved?: () => void;
}

interface FormValues {
  name: string;
  description: string;
  image: string;
  background: string;
  options: UserOptions;
  links: UserLink[];
}

const BG_PRESETS = ['#08050f', '#0f172a', '#1c1917', '#1e1b4b', '#2e1065', '#3b0764'];
const TEXT_PRESETS = ['#f5f3ff', '#ffffff', '#ede9fe', '#fef3c7', '#e0f2fe', '#bbf7d0'];
const BUTTON_PRESETS = ['#7c3aed', '#8b5cf6', '#d946ef', '#ec4899', '#0ea5e9', '#10b981'];

const DEFAULT_OPTIONS: UserOptions = {
  color: '#08050f',
  buttonColor: '#7c3aed',
  buttonText: '#ffffff',
  buttonRadius: 'rounded-xl',
  textColor: '#f5f3ff',
};

const FormEdit = ({ data, onCancel, onSaved }: FormEditProps) => {
  const [errorFile, setErrorFile] = useState(false);
  const [image, setImage] = useState('');
  const [imageError, setImageError] = useState(false);
  const [background, setBackground] = useState('');
  const [backgroundError, setBackgroundError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [fetchingTitle, setFetchingTitle] = useState<number | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const lastFetched = useRef<Record<number, string>>({});
  const dirtyRef = useRef(false);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    return () => {
      if (savedTimer.current) clearTimeout(savedTimer.current);
    };
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const normalizeUrl = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const url = new URL(withProtocol);
      return url.hostname.includes('.') ? url.href : null;
    } catch {
      return null;
    }
  };

  const fillLinkTitle = async (
    rawUrl: string,
    index: number,
    currentTitle: string,
    setFieldValue: (field: string, value: string) => void
  ) => {
    const url = normalizeUrl(rawUrl);
    if (!url || currentTitle.trim()) return;
    if (lastFetched.current[index] === url) return;
    lastFetched.current[index] = url;
    setFetchingTitle(index);
    try {
      const metadata = await getLinkMetadata(url);
      if (metadata?.title) {
        setFieldValue(`links.${index}.title`, metadata.title);
      } else {
        delete lastFetched.current[index];
      }
    } finally {
      setFetchingTitle((current) => (current === index ? null : current));
    }
  };

  const buttonEditUser = async (infoUser: UserUpdatePayload) => {
    setLoading(true);
    setSaveError('');
    try {
      const raw = localAuth();
      if (!raw) {
        setSaveError('Tu sesión expiró. Iniciá sesión nuevamente.');
        return;
      }
      const localstorage = JSON.parse(raw) as AuthSession | null;
      if (!localstorage) {
        setSaveError('Tu sesión expiró. Iniciá sesión nuevamente.');
        return;
      }
      const id = localstorage.id;
      const token = localstorage.token;
      const newUser = await editUser(id, infoUser, token);
      if (newUser) {
        const infoNewUser: AuthSession = {
          ...localstorage,
          image: infoUser.image || localstorage.image,
        };
        localAuth('login', infoNewUser);
        login(infoNewUser);
        setSaved(true);
        savedTimer.current = setTimeout(() => {
          onSaved?.();
          onCancel();
        }, 700);
      } else {
        setSaveError('No se pudieron guardar los cambios. Intentá de nuevo.');
      }
    } catch {
      setSaveError('No se pudieron guardar los cambios. Intentá de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>,
    onLoaded: (dataUrl: string) => void
  ) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (file.size < 4000000) {
      toBase64(file).then(onLoaded);
      setErrorFile(false);
    } else {
      setErrorFile(true);
    }
  };

  const dataOptions = data?.options?.[0];
  const profileTheme = getProfileTheme(dataOptions);
  const imageSrc = image || (data?.image !== SAMPLE_IMAGE ? data?.image : '');
  const backgroundSrc = background || (data?.background !== SAMPLE_BG ? data?.background : '');
  const avatarInitial = (data?.name || data?.username || 'V').charAt(0).toUpperCase();

  const initialValues: FormValues = {
    name: data?.name || '',
    description: data?.description || '',
    image: '',
    background: '',
    options: { ...profileTheme },
    links: data?.links ? data.links.map((link) => ({ ...link })) : [],
  };

  return (
    <Formik<FormValues>
      initialValues={initialValues}
      onSubmit={(values) => {
        const infoUser = prepareData(values, image, background);
        buttonEditUser(infoUser);
      }}
    >
      {({ handleChange, setFieldValue, values, dirty }) => {
        const hasChanges = dirty || image !== '' || background !== '';
        dirtyRef.current = hasChanges && !saved;

        const requestCancel = () => {
          if (loading || saved) return;
          if (hasChanges && !window.confirm('Hay cambios sin guardar. ¿Descartarlos?')) return;
          onCancel();
        };

        const preview = (
          <div
            className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl"
            style={{ background: values.options.color }}
          >
            <div className="relative h-24 w-full overflow-hidden">
              {backgroundSrc && !backgroundError ? (
                <img
                  className="h-full w-full object-cover"
                  src={backgroundSrc}
                  alt=""
                  onError={() => setBackgroundError(true)}
                />
              ) : (
                <div className="h-full w-full bg-linear-to-br from-vink-800 via-ink-800 to-secondary-800" />
              )}
            </div>
            <div className="px-4 pb-5">
              <div
                className="relative z-10 -mt-10 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-4 p-0.5 shadow-lg"
                style={{ background: values.options.color, borderColor: values.options.color }}
              >
                {imageSrc && !imageError ? (
                  <img
                    className="h-full w-full rounded-full object-cover"
                    src={imageSrc}
                    alt=""
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-linear-to-br from-vink-500 to-secondary-600 text-xl font-bold text-white">
                    {avatarInitial}
                  </span>
                )}
              </div>
              <p
                className="mt-3 truncate text-lg font-bold"
                style={{ color: values.options.textColor }}
              >
                {values.name.trim() || data.name || data.username}
              </p>
              <p className="text-xs opacity-60" style={{ color: values.options.textColor }}>
                @{data.username}
              </p>
              {values.description.trim() && (
                <p
                  className="mt-3 line-clamp-4 whitespace-pre-wrap text-xs leading-relaxed opacity-80"
                  style={{ color: values.options.textColor }}
                >
                  {values.description}
                </p>
              )}
              <div className="mt-4 flex flex-col gap-2">
                {(values.links.length > 0 ? values.links : [{ title: MY_LINK, link: '' }])
                  .slice(0, 4)
                  .map((link, index) => (
                    <div
                      key={index}
                      className={`truncate px-3 py-2 text-center text-xs font-semibold shadow ${values.options.buttonRadius}`}
                      style={{
                        background: values.options.buttonColor,
                        color: values.options.buttonText,
                      }}
                    >
                      {link.title.trim() || 'Título del enlace'}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        );

        return (
          <Form className="space-y-6 text-vink-100">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
              <div className="min-w-0 space-y-6">
                <details className="rounded-2xl border border-white/10 bg-ink-900/50 p-4 lg:hidden">
                  <summary className="cursor-pointer text-sm font-semibold text-vink-100">
                    Vista previa
                  </summary>
                  <div className="mt-4">{preview}</div>
                </details>

                {/* Perfil */}
                <section
                  id="perfil"
                  className="scroll-mt-24 rounded-2xl border border-white/10 bg-ink-900/50 p-5 shadow-xl sm:p-7"
                >
                  <div className="mb-6">
                    <h2 className="text-base font-bold text-vink-50">Perfil</h2>
                    <p className="mt-1 text-sm text-vink-200/60">
                      Tu foto, nombre y descripción pública.
                    </p>
                  </div>

                  <div className="grid gap-6 md:grid-cols-[auto_1fr]">
                    {/* Foto */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                        {USER_PHOTO}
                      </label>
                      <div className="mt-2 flex flex-col items-start gap-3">
                        <span className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-vink-400/25 bg-ink-700">
                          {imageSrc && !imageError ? (
                            <img
                              className="h-full w-full object-cover"
                              src={imageSrc}
                              alt=""
                              onError={() => setImageError(true)}
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center bg-linear-to-br from-vink-500 to-secondary-600 text-2xl font-bold text-white">
                              {avatarInitial}
                            </span>
                          )}
                        </span>
                        <label className="inline-flex cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-2 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20 focus-within:ring-2 focus-within:ring-vink-300/70">
                          Cambiar
                          <input
                            onChange={(event) =>
                              handleImageChange(event, (dataUrl) => {
                                setImage(dataUrl);
                                setImageError(false);
                              })
                            }
                            type="file"
                            className="sr-only"
                            accept="image/jpeg,image/png,image/jpg"
                            name="image"
                          />
                        </label>
                        <span className="text-[11px] text-vink-200/45">JPG o PNG, máx. 4 MB</span>
                      </div>
                    </div>

                    <div className="space-y-5">
                      {/* Nombre */}
                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label
                            htmlFor="name"
                            className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55"
                          >
                            {USER_NAME}
                          </label>
                          <span className="text-[11px] text-vink-200/40">
                            {values.name.length}/40
                          </span>
                        </div>
                        <input
                          onChange={(event) =>
                            setFieldValue('name', event.target.value.slice(0, 40))
                          }
                          value={values.name}
                          type="text"
                          className="field-input"
                          name="name"
                          id="name"
                          placeholder={data.name || data.username}
                          autoComplete="off"
                        />
                      </div>

                      {/* Descripción */}
                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label
                            htmlFor="description"
                            className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55"
                          >
                            {USER_DESC}
                          </label>
                          <span className="text-[11px] text-vink-200/40">
                            {values.description.length}/500
                          </span>
                        </div>
                        <textarea
                          onChange={(event) =>
                            setFieldValue('description', event.target.value.slice(0, 500))
                          }
                          value={values.description}
                          className="field-input min-h-32 resize-y"
                          name="description"
                          id="description"
                          autoComplete="off"
                          rows={5}
                          placeholder="Contá algo sobre vos. Admite Markdown."
                        />
                        <p className="mt-1.5 text-[11px] text-vink-200/45">
                          Admite Markdown: **negrita**, listas, enlaces.
                        </p>
                      </div>
                    </div>
                  </div>
                  {errorFile && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      El archivo debe pesar menos de 4 MB.
                    </div>
                  )}
                </section>

                {/* Apariencia */}
                <section
                  id="apariencia"
                  className="scroll-mt-24 rounded-2xl border border-white/10 bg-ink-900/50 p-5 shadow-xl sm:p-7"
                >
                  <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-vink-50">Apariencia</h2>
                      <p className="mt-1 text-sm text-vink-200/60">
                        Colores y estilo de tu perfil público.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFieldValue('options', { ...DEFAULT_OPTIONS })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-vink-200/75 transition hover:bg-white/10 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restablecer
                    </button>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* Color de fondo */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                        {USER_COLOR}
                      </label>
                      <div className="mt-3 flex items-center gap-3">
                        <span
                          className="inline-block h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/15"
                          style={{ background: values.options.color }}
                        ></span>
                        <div className="flex min-w-0 flex-col gap-1">
                          <label
                            htmlFor="color"
                            className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-1.5 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20 focus-within:ring-2 focus-within:ring-vink-300/70"
                          >
                            Elegir
                            <input
                              onChange={handleChange}
                              value={values.options.color}
                              name="options.color"
                              id="color"
                              type="color"
                              className="sr-only"
                            />
                          </label>
                          <span className="font-mono text-[11px] uppercase text-vink-200/50">
                            {values.options.color}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {BG_PRESETS.map((color) => (
                          <button
                            key={color}
                            type="button"
                            aria-label={`Usar color ${color}`}
                            onClick={() => setFieldValue('options.color', color)}
                            className={`h-6 w-6 rounded-full border transition ${
                              values.options.color.toLowerCase() === color
                                ? 'border-vink-300 ring-2 ring-vink-400/60'
                                : 'border-white/15 hover:scale-110'
                            }`}
                            style={{ background: color }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Color de texto */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                        {TEXT_COLOR}
                      </label>
                      <div className="mt-3 flex items-center gap-3">
                        <span
                          className="inline-block h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/15"
                          style={{ background: values.options.textColor }}
                        ></span>
                        <div className="flex min-w-0 flex-col gap-1">
                          <label
                            htmlFor="textColor"
                            className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-1.5 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20 focus-within:ring-2 focus-within:ring-vink-300/70"
                          >
                            Elegir
                            <input
                              onChange={handleChange}
                              value={values.options.textColor}
                              name="options.textColor"
                              id="textColor"
                              type="color"
                              className="sr-only"
                            />
                          </label>
                          <span className="font-mono text-[11px] uppercase text-vink-200/50">
                            {values.options.textColor}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {TEXT_PRESETS.map((color) => (
                          <button
                            key={color}
                            type="button"
                            aria-label={`Usar color ${color}`}
                            onClick={() => setFieldValue('options.textColor', color)}
                            className={`h-6 w-6 rounded-full border transition ${
                              values.options.textColor.toLowerCase() === color
                                ? 'border-vink-300 ring-2 ring-vink-400/60'
                                : 'border-white/15 hover:scale-110'
                            }`}
                            style={{ background: color }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Portada */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:col-span-2">
                      <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                        {USER_BG}
                      </label>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <span className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-vink-400/25 bg-ink-700">
                          {backgroundSrc && !backgroundError ? (
                            <img
                              className="h-full w-full object-cover"
                              src={backgroundSrc}
                              alt=""
                              onError={() => setBackgroundError(true)}
                            />
                          ) : (
                            <span className="relative block h-full w-full bg-linear-to-br from-vink-800 via-ink-800 to-secondary-800">
                              <span className="absolute -left-3 -top-3 h-8 w-8 rounded-full bg-vink-400/30 blur-md" />
                              <span className="absolute -bottom-4 -right-2 h-9 w-9 rounded-full bg-secondary-500/30 blur-md" />
                            </span>
                          )}
                        </span>
                        <div className="flex flex-col gap-1">
                          <label className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-1.5 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20 focus-within:ring-2 focus-within:ring-vink-300/70">
                            Cambiar
                            <input
                              onChange={(event) =>
                                handleImageChange(event, (dataUrl) => {
                                  setBackground(dataUrl);
                                  setBackgroundError(false);
                                })
                              }
                              type="file"
                              className="sr-only"
                              accept="image/jpeg,image/png,image/jpg"
                              name="background"
                            />
                          </label>
                          <span className="text-[11px] text-vink-200/45">JPG o PNG, máx. 4 MB</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Botón */}
                  <div className="mt-6 border-t border-white/10 pt-6">
                    <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                      {BUTTON}
                    </label>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded px-8 py-3 text-sm font-semibold shadow-lg ${values.options.buttonRadius}`}
                        style={{
                          background: values.options.buttonColor,
                          color: values.options.buttonText,
                        }}
                      >
                        {MY_LINK}
                      </span>
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="buttonColor"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-2 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20 focus-within:ring-2 focus-within:ring-vink-300/70"
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/20"
                            style={{ background: values.options.buttonColor }}
                          />
                          {BG_COLOR}
                          <input
                            onChange={handleChange}
                            value={values.options.buttonColor}
                            name="options.buttonColor"
                            id="buttonColor"
                            type="color"
                            className="sr-only"
                          />
                        </label>
                        <label
                          htmlFor="buttonText"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-2 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20 focus-within:ring-2 focus-within:ring-vink-300/70"
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/20"
                            style={{ background: values.options.buttonText }}
                          />
                          {TEXT_COLOR}
                          <input
                            onChange={handleChange}
                            value={values.options.buttonText}
                            name="options.buttonText"
                            id="buttonText"
                            type="color"
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <Select
                        aria-label="Radio de botón"
                        placeholder="Radio de botón"
                        className="w-auto"
                        selectedKey={values.options.buttonRadius}
                        onSelectionChange={(radius) => {
                          if (radius != null) {
                            setFieldValue('options.buttonRadius', String(radius));
                          }
                        }}
                      >
                        <Select.Trigger className="field-input w-auto cursor-pointer py-2.5 text-sm">
                          <Select.Value />
                          <Select.Indicator />
                        </Select.Trigger>
                        <Select.Popover className="rounded-xl border border-white/10 bg-ink-800 p-1 text-vink-100 shadow-2xl">
                          <ListBox>
                            <ListBox.Item
                              id="rounded-none"
                              textValue="Cuadrado"
                              className="data-[hovered=true]:bg-vink-500/20 data-[focused=true]:bg-vink-500/20"
                            >
                              Cuadrado
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                            <ListBox.Item
                              id="rounded"
                              textValue="Suave"
                              className="data-[hovered=true]:bg-vink-500/20 data-[focused=true]:bg-vink-500/20"
                            >
                              Suave
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                            <ListBox.Item
                              id="rounded-xl"
                              textValue="Redondeado"
                              className="data-[hovered=true]:bg-vink-500/20 data-[focused=true]:bg-vink-500/20"
                            >
                              Redondeado
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                            <ListBox.Item
                              id="rounded-full"
                              textValue="Píldora"
                              className="data-[hovered=true]:bg-vink-500/20 data-[focused=true]:bg-vink-500/20"
                            >
                              Píldora
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                          </ListBox>
                        </Select.Popover>
                      </Select>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {BUTTON_PRESETS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          aria-label={`Usar color de botón ${color}`}
                          onClick={() => setFieldValue('options.buttonColor', color)}
                          className={`h-6 w-6 rounded-full border transition ${
                            values.options.buttonColor.toLowerCase() === color
                              ? 'border-vink-300 ring-2 ring-vink-400/60'
                              : 'border-white/15 hover:scale-110'
                          }`}
                          style={{ background: color }}
                        />
                      ))}
                    </div>
                  </div>
                </section>

                {/* Enlaces */}
                <section
                  id="enlaces"
                  className="scroll-mt-24 rounded-2xl border border-white/10 bg-ink-900/50 p-5 shadow-xl sm:p-7"
                >
                  <div className="mb-6 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-vink-50">{USER_LINK}</h2>
                      <p className="mt-1 text-sm text-vink-200/60">
                        Arrastra el ícono para reordenar. El título se completa al pegar un link.
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-vink-200/60">
                      {values.links.length}
                    </span>
                  </div>

                  <FieldArray
                    name="links"
                    render={(arrayHelpers) => (
                      <div className="space-y-3">
                        {values.links.map((_link, index) => {
                          const rawLink = values.links[index].link;
                          const invalidLink =
                            rawLink.trim() !== '' && normalizeUrl(rawLink) === null;

                          return (
                            <div key={index}>
                              <div
                                className={`flex flex-col gap-2 rounded-xl border border-transparent p-1 transition sm:flex-row sm:items-center ${
                                  dragIndex !== null && overIndex === index && dragIndex !== index
                                    ? 'border-vink-400/60 bg-vink-500/5'
                                    : ''
                                } ${dragIndex === index ? 'opacity-50' : ''}`}
                                onDragOver={(event) => {
                                  if (dragIndex === null) return;
                                  event.preventDefault();
                                  event.dataTransfer.dropEffect = 'move';
                                  if (overIndex !== index) setOverIndex(index);
                                }}
                                onDragLeave={(event) => {
                                  if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                                    setOverIndex((current) =>
                                      current === index ? null : current
                                    );
                                  }
                                }}
                                onDrop={(event) => {
                                  event.preventDefault();
                                  if (dragIndex !== null && dragIndex !== index) {
                                    arrayHelpers.move(dragIndex, index);
                                  }
                                  setDragIndex(null);
                                  setOverIndex(null);
                                }}
                              >
                                <div
                                  draggable
                                  onDragStart={(event) => {
                                    setDragIndex(index);
                                    event.dataTransfer.effectAllowed = 'move';
                                    event.dataTransfer.setData('text/plain', String(index));
                                  }}
                                  onDragEnd={() => {
                                    setDragIndex(null);
                                    setOverIndex(null);
                                  }}
                                  className="inline-flex h-10 w-8 shrink-0 cursor-grab items-center justify-center rounded-xl text-vink-200/50 transition hover:bg-vink-500/10 hover:text-vink-100 active:cursor-grabbing"
                                  aria-label={`Reordenar enlace ${index + 1}`}
                                  title="Arrastrar para reordenar"
                                >
                                  <GripVertical className="h-4 w-4" />
                                </div>
                                <Field
                                  autoComplete="off"
                                  placeholder={
                                    fetchingTitle === index ? 'Obteniendo título...' : 'Título'
                                  }
                                  className="field-input min-w-0 flex-1"
                                  name={`links.${index}.title`}
                                />
                                <Field
                                  autoComplete="off"
                                  placeholder="https://ejemplo.com"
                                  aria-invalid={invalidLink}
                                  className={`field-input min-w-0 flex-1 ${
                                    invalidLink ? 'border-rose-400/60' : ''
                                  }`}
                                  name={`links.${index}.link`}
                                  onPaste={(event: ClipboardEvent<HTMLInputElement>) =>
                                    fillLinkTitle(
                                      event.clipboardData.getData('text'),
                                      index,
                                      values.links[index].title,
                                      setFieldValue
                                    )
                                  }
                                  onBlur={(event: FocusEvent<HTMLInputElement>) =>
                                    fillLinkTitle(
                                      event.currentTarget.value,
                                      index,
                                      values.links[index].title,
                                      setFieldValue
                                    )
                                  }
                                />
                                <div className="flex shrink-0 items-center gap-1 self-end sm:self-auto">
                                  <button
                                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-vink-200/70 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200 ${
                                      values.links.length <= 1 ? 'invisible' : ''
                                    }`}
                                    type="button"
                                    onClick={() => arrayHelpers.remove(index)}
                                    aria-label={`Eliminar enlace ${index + 1}`}
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                              {fetchingTitle === index && (
                                <p className="mt-1 pl-10 text-[11px] text-vink-300/70">
                                  Buscando título automáticamente...
                                </p>
                              )}
                              {invalidLink && (
                                <p className="mt-1 flex items-center gap-1 pl-10 text-[11px] text-rose-300">
                                  <AlertCircle className="h-3 w-3" />
                                  Ingresá una URL válida (ej. https://ejemplo.com)
                                </p>
                              )}
                            </div>
                          );
                        })}
                        <button
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-vink-400/25 bg-vink-500/5 px-4 py-2.5 text-xs font-semibold text-vink-200 transition hover:border-vink-400/50 hover:bg-vink-500/10"
                          type="button"
                          onClick={() => arrayHelpers.push({ title: '', link: '' })}
                        >
                          <Plus className="h-4 w-4" />
                          {ADD_LINK}
                        </button>
                      </div>
                    )}
                  />
                </section>
              </div>

              <aside className="sticky top-20 hidden lg:block">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                  Vista previa
                </p>
                {preview}
              </aside>
            </div>

            {/* Acciones */}
            <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-2xl border border-white/10 bg-ink-900/90 p-4 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                {saveError ? (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {saveError}
                  </p>
                ) : saved ? (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                    <Check className="h-4 w-4 shrink-0" />
                    Cambios guardados. Volviendo al perfil...
                  </p>
                ) : hasChanges ? (
                  <p className="flex items-center gap-1.5 text-xs text-amber-200/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                    Tenés cambios sin guardar.
                  </p>
                ) : (
                  <p className="text-xs text-vink-200/60">
                    Los cambios se reflejan en tu perfil público al guardar.
                  </p>
                )}
              </div>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={requestCancel}
                  disabled={loading || saved}
                  className="btn-secondary px-5 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancelar
                </button>
                {loading || saved ? (
                  <button
                    type="submit"
                    disabled
                    className="btn-primary px-5 py-2.5 opacity-80"
                  >
                    <Loader className="h-5 w-5" />
                    {saved ? 'Guardado' : SAVING_TEXT}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!hasChanges}
                    className="btn-primary px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {SAVE_PROFILE}
                  </button>
                )}
              </div>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

const SAVING_TEXT = 'Guardando...';

export default FormEdit;
