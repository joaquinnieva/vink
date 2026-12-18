'use client';

/* eslint-disable react-hooks/exhaustive-deps */
import { Field, FieldArray, Form, Formik } from 'formik';
import { ListBox, Select } from '@heroui/react';
import { X } from 'lucide-react';
import { useState } from 'react';
import {
  ADD_LINK,
  BG_COLOR,
  BUTTON,
  EDIT_PROFILE,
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
  USER_PHOTO
} from '../../data/constants';
import { editUser } from '../../functions/apiService';
import { toBase64 } from '../../functions/fileToBlob';
import localAuth from '../../functions/localAuth';
import { prepareData } from '../../functions/prepareData';
import { getProfileTheme } from '../../functions/profileTheme';
import useAuthStore from '../../store/authStore';
import Loader from '../Loader/Loader';

const FormEdit = ({ data, close, onSaved }) => {
  const [errorFile, setErrorFile] = useState(false);
  const [image, setImage] = useState('');
  const [imageError, setImageError] = useState(false);
  const [background, setBackground] = useState('');
  const [backgroundError, setBackgroundError] = useState(false);
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);
  const buttonEditUser = async (infoUser) => {
    setLoading(true);
    try {
      const localstorage = JSON.parse(localAuth());
      if (!localstorage) return;
      const id = localstorage.id;
      const token = localstorage.token;
      const newUser = await editUser(id, infoUser, token);
      if (newUser) {
        const infoNewUser = {
          ...localstorage,
          image: infoUser.image || localstorage.image,
        };
        localAuth('login', infoNewUser);
        login(infoNewUser);
        onSaved?.();
        close();
      }
    } finally {
      setLoading(false);
    }
  };
  const dataOptions = data?.options?.[0];
  const profileTheme = getProfileTheme(dataOptions);
  const imageSrc = image || (data?.image !== SAMPLE_IMAGE ? data?.image : '');
  const backgroundSrc = background || (data?.background !== SAMPLE_BG ? data?.background : '');
  const avatarInitial = (data?.name || data?.username || 'V').charAt(0).toUpperCase();
  return (
    <Formik
      initialValues={{
        name: '',
        description: data?.description || '',
        image: '',
        background: '',
        options: {
          color: profileTheme.color,
          buttonColor: profileTheme.buttonColor,
          buttonText: profileTheme.buttonText,
          buttonRadius: profileTheme.buttonRadius,
          textColor: profileTheme.textColor,
        },
        links: data?.links || [],
      }}
      onSubmit={(values) => {
        const infoUser = prepareData(values, image, background);
        buttonEditUser(infoUser);
      }}
    >
      {({ handleChange, setFieldValue, values }) => (
        <Form className="flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-800/95 text-vink-100 shadow-2xl backdrop-blur-xl">
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-ink-900/50 px-5 py-4 sm:px-7">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vink-300/70">
                Mi cuenta
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-vink-50">Editar perfil</h2>
            </div>
            <button
              type="button"
              onClick={close}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-vink-100 transition hover:border-vink-400/40 hover:bg-vink-500/20"
              aria-label="Cerrar edición"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="min-h-0 flex-auto space-y-6 overflow-y-auto p-5 sm:p-7">
            {/* Imagenes */}
              <div className="grid gap-5 sm:grid-cols-3">
                {/* Foto */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                    {USER_PHOTO}
                  </label>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-vink-400/25 bg-ink-700">
                      {imageSrc && !imageError ? (
                        <img
                          className="h-full w-full object-cover"
                          src={imageSrc}
                          alt=""
                          onError={() => setImageError(true)}
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center bg-linear-to-br from-vink-500 to-secondary-600 text-base font-bold text-white">
                          {avatarInitial}
                        </span>
                      )}
                    </span>
                    <label className="inline-flex cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-2 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20">
                      {EDIT_PROFILE}
                      <input
                        onChange={(event) => {
                          if (event.currentTarget.files[0].size < 4000000) {
                            toBase64(event.currentTarget.files[0]).then((data) => {
                              setImage(data);
                              setImageError(false);
                            });
                            setErrorFile(false);
                          } else {
                            setErrorFile(true);
                          }
                        }}
                        type="file"
                        className="hidden"
                        accept="image/jpeg,image/png,image/jpg"
                        name="image"
                      />
                    </label>
                  </div>
                </div>

                {/* Color */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                    {USER_COLOR}
                  </label>
                  <div className="mt-2 flex items-center gap-3">
                    <span
                      className="inline-block h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/15"
                      style={{ background: values.options.color }}
                    ></span>
                    <label
                      htmlFor="color"
                      className="inline-flex cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-2 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20"
                    >
                      {EDIT_PROFILE}
                    </label>
                    <input
                      onChange={handleChange}
                      value={values.options.color}
                      name={`options.color`}
                      id="color"
                      type="color"
                      className="invisible absolute"
                    />
                  </div>
                </div>

                {/* Portada */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                    {USER_BG}
                  </label>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-vink-400/25 bg-ink-700">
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
                    <label className="inline-flex cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-2 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20">
                      {EDIT_PROFILE}
                      <input
                        onChange={(event) => {
                          if (event.currentTarget.files[0].size < 4000000) {
                            toBase64(event.currentTarget.files[0]).then((data) => {
                              setBackground(data);
                              setBackgroundError(false);
                            });
                            setErrorFile(false);
                          } else {
                            setErrorFile(true);
                          }
                        }}
                        type="file"
                        className="hidden"
                        accept="image/jpeg,image/png,image/jpg"
                        name="background"
                      />
                    </label>
                  </div>
                </div>
              </div>
              {errorFile && <div className="text-sm text-rose-300"> El archivo debe pesar menos de 4MB </div>}

              {/* Nombre */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55"
                >
                  {USER_NAME}
                </label>
                <input
                  onChange={handleChange}
                  value={values.name}
                  type="text"
                  className="field-input"
                  name="name"
                  id="name"
                  placeholder={data.name}
                  autoComplete="off"
                />
              </div>

              {/* Descripción */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55"
                >
                  {USER_DESC}
                </label>
                <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
                  <textarea
                    onChange={handleChange}
                    value={values.description}
                    className="field-input min-h-32 resize-y"
                    name="description"
                    id="description"
                    autoComplete="off"
                    rows={5}
                  />
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                      {TEXT_COLOR}
                    </label>
                    <div className="mt-1.5 flex items-center gap-3">
                      <span
                        className="inline-block h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/15"
                        style={{ background: values.options.textColor }}
                      ></span>
                      <label
                        htmlFor="textColor"
                        className="inline-flex cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-2 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20"
                      >
                        {EDIT_PROFILE}
                      </label>
                      <input
                        onChange={handleChange}
                        value={values.options.textColor}
                        name={`options.textColor`}
                        id="textColor"
                        type="color"
                        className="invisible absolute"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Enlaces */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                  {USER_LINK}
                </label>
                <div className="mt-2">
                  <FieldArray
                    name="links"
                    render={(arrayHelpers) => (
                      <div className="space-y-3">
                        {values.links && values.links.length > 0 ? (
                          values.links.map((link, index) => (
                            <div key={index}>
                              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <Field
                                  autoComplete="off"
                                  placeholder="Título"
                                  className="field-input min-w-0 flex-1"
                                  name={`links.${index}.title`}
                                />
                                <Field
                                  autoComplete="off"
                                  placeholder="https://ejemplo.com"
                                  className="field-input min-w-0 flex-1"
                                  name={`links.${index}.link`}
                                />
                                <button
                                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-xl border border-white/10 bg-white/5 text-vink-200/70 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200 sm:self-auto ${
                                    index === 0 ? 'invisible' : ''
                                  }`}
                                  type="button"
                                  onClick={() => arrayHelpers.remove(index)}
                                  aria-label="Eliminar enlace"
                                >
                                  &#10006;
                                </button>
                              </div>
                              {index === values.links.length - 1 && (
                                <button
                                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-vink-400/25 bg-vink-500/5 px-4 py-2 text-xs font-semibold text-vink-200 transition hover:bg-vink-500/10"
                                  type="button"
                                  onClick={() => arrayHelpers.insert(index + 1, { title: '', link: '' })}
                                >
                                  <span className="text-base leading-none">&#10011;</span>
                                  {ADD_LINK}
                                </button>
                              )}
                            </div>
                          ))
                        ) : (
                          <button
                            className="inline-flex items-center gap-2 rounded-xl border border-dashed border-vink-400/30 bg-vink-500/5 px-4 py-2.5 text-sm font-semibold text-vink-200 transition hover:bg-vink-500/10"
                            type="button"
                            onClick={() => arrayHelpers.push({ title: '', link: '' })}
                          >
                            <span className="text-lg leading-none">+</span>
                            {ADD_LINK}
                          </button>
                        )}
                      </div>
                    )}
                  />
                </div>
              </div>

              {/* Boton */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-vink-200/55">
                  {BUTTON}
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded px-8 py-3 text-sm font-semibold shadow-lg ${values.options.buttonRadius}`}
                    style={{ background: values.options.buttonColor, color: values.options.buttonText }}
                  >
                    {MY_LINK}
                  </span>
                  <label
                    htmlFor="buttonColor"
                    className="inline-flex cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-2 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20"
                  >
                    {BG_COLOR}
                  </label>
                  <input
                    onChange={handleChange}
                    value={values.options.buttonColor}
                    name={`options.buttonColor`}
                    id="buttonColor"
                    type="color"
                    className="invisible absolute"
                  />
                  <label
                    htmlFor="buttonText"
                    className="inline-flex cursor-pointer items-center rounded-lg border border-vink-400/25 bg-vink-500/10 px-3 py-2 text-xs font-semibold text-vink-100 transition hover:bg-vink-500/20"
                  >
                    {TEXT_COLOR}
                  </label>
                  <input
                    onChange={handleChange}
                    value={values.options.buttonText}
                    name={`options.buttonText`}
                    id="buttonText"
                    type="color"
                    className="invisible absolute"
                  />
                  <Select
                    aria-label="Radio de botón"
                    className="w-auto"
                    selectedKey={values.options.buttonRadius}
                    onSelectionChange={(radius) => {
                      if (radius != null) {
                        setFieldValue('options.buttonRadius', radius);
                      }
                    }}
                  >
                    <Select.Trigger className="field-input w-auto cursor-pointer py-2.5 text-sm">
                      <Select.Value placeholder="Radio de botón" />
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
              </div>
            </div>

            {/* Boton Guardar */}
            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-white/10 bg-ink-900/60 px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={close}
                className="btn-secondary px-5 py-2.5"
              >
                Cancelar
              </button>
              {loading ? (
                <button
                  type="submit"
                  disabled
                  className="btn-primary px-5 py-2.5 opacity-80"
                >
                  <Loader className="h-5 w-5" />
                  <span className="sr-only">{SAVE_PROFILE}</span>
                </button>
              ) : (
                <button type="submit" className="btn-primary px-6 py-2.5">
                  {SAVE_PROFILE}
                </button>
              )}
            </div>
        </Form>
      )}
    </Formik>
  );
};

export default FormEdit;
