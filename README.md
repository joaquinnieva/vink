<h1 align="center">Vink</h1>

<p align="center">
  Crea tu perfil personal, centraliza tu información y compártela con un solo enlace.
</p>

---

## Sobre el proyecto

**Vink** es una aplicación web para crear y compartir un perfil personal. Permite reunir en un mismo lugar tu presentación, foto, enlaces y contenido en formato Markdown, con opciones de personalización visual, y compartirlo mediante una URL pública.

Este repositorio contiene el **frontend** de la aplicación, construido con Next.js (App Router) y React. Consume una API externa para la autenticación y la gestión de usuarios.

## Funcionalidades

- Registro e inicio de sesión (incluye acceso con Google).
- Perfil público accesible mediante `/user/:username`.
- Edición del perfil: nombre, descripción, foto y portada.
- Enlaces personalizados con botón para copiar al portapapeles.
- Contenido enriquecido con soporte de Markdown (GFM y HTML).
- Personalización del perfil: color de fondo y color de texto.
- Copia del enlace público del perfil.
- Diseño responsive con Tailwind CSS.
- Página 404 para rutas inexistentes.

## Tecnologías

- [Next.js](https://nextjs.org/) (App Router en `/app`)
- [React 19](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [HeroUI](https://www.heroui.com/)
- [Zustand](https://zustand.docs.pmnd.rs/) (estado de sesión)
- [Formik](https://formik.org/) (formularios)
- [Axios](https://axios-http.com/) (cliente HTTP)
- [react-markdown](https://github.com/remarkjs/react-markdown), `remark-gfm` y `rehype-raw`
- [Lucide](https://lucide.dev/) (iconos)

## Requisitos

- [Node.js](https://nodejs.org/) 20.9+
- npm

## Instalación y uso

```bash
# 1. Clonar el repositorio
git clone https://github.com/joaquinnieva/vink.git
cd vink

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`.

### Scripts disponibles

| Comando         | Descripción                                  |
| --------------- | -------------------------------------------- |
| `npm run dev`   | Inicia el entorno de desarrollo              |
| `npm run build` | Genera la versión de producción en `.next/`  |
| `npm run start` | Inicia el servidor de producción             |

## Rutas

| Ruta             | Descripción                                      |
| ---------------- | ------------------------------------------------ |
| `/`              | Página de inicio                                  |
| `/login`         | Inicio de sesión                                  |
| `/register`      | Registro de usuario                               |
| `/user/:username`| Perfil público del usuario                        |
| `*`              | Página 404                                        |

> Si el usuario ya tiene sesión iniciada, `/login` y `/register` redirigen a su perfil.

## Estructura del proyecto

```text
.
├── app/                    # Rutas y vistas (Next.js App Router)
│   ├── home/               # Redirección de /home a /
│   ├── login/              # Inicio de sesión
│   ├── register/           # Registro de usuario
│   ├── user/[username]/    # Perfil público del usuario
│   ├── globals.css         # Estilos globales y configuración de Tailwind
│   ├── layout.jsx          # Layout raíz y metadata
│   ├── not-found.jsx       # Página 404
│   └── page.jsx            # Página de inicio (/)
├── public/                 # Recursos estáticos (favicon, logo)
├── src/
│   ├── components/         # Componentes reutilizables de UI
│   ├── data/               # Constantes, textos y datos de la landing
│   ├── functions/          # Servicios de API y utilidades
│   ├── images/             # Ilustraciones e imágenes importadas
│   └── store/              # Estado global con Zustand
├── jsconfig.json           # Alias de rutas (@/*)
├── next.config.mjs         # Configuración de Next.js
├── postcss.config.mjs      # Configuración de PostCSS / Tailwind
└── package.json
```

## API

El frontend se comunica con la API de Vink definida en `src/functions/apiService.js`:

```text
https://api-vink.onrender.com/api
```

Endpoints utilizados:

| Método | Endpoint        | Descripción                  |
| ------ | --------------- | ---------------------------- |
| POST   | `/login`        | Iniciar sesión               |
| POST   | `/user`         | Registrar usuario            |
| GET    | `/user/:username` | Obtener datos de un perfil |
| PUT    | `/user/:id`     | Editar perfil (requiere token) |

## Despliegue

El proyecto está listo para desplegarse en plataformas compatibles con Next.js (por ejemplo, Vercel). Para ejecutar el build de producción localmente:

```bash
npm run build
npm run start
```

---

Desarrollado por [Joaquín Nieva](https://github.com/joaquinnieva).
