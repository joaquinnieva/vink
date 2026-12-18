<h1 align="center">Vink</h1>

<p align="center">
  Crea tu perfil personal, centraliza tu información y compártela con un solo enlace.
</p>

---

## Sobre el proyecto

**Vink** es una aplicación web para crear y compartir un perfil personal. Permite reunir en un mismo lugar tu presentación, foto, enlaces y contenido en formato Markdown, con opciones de personalización visual, y compartirlo mediante una URL pública.

Este repositorio contiene el **frontend** de la aplicación, construido con React y Vite. Consume una API externa para la autenticación y la gestión de usuarios.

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

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [HeroUI](https://www.heroui.com/)
- [Zustand](https://zustand.docs.pmnd.rs/) (estado de sesión)
- [Formik](https://formik.org/) (formularios)
- [Axios](https://axios-http.com/) (cliente HTTP)
- [react-markdown](https://github.com/remarkjs/react-markdown), `remark-gfm` y `rehype-raw`
- [Lucide](https://lucide.dev/) (iconos)

## Requisitos

- [Node.js](https://nodejs.org/) 20.19+ o 22.12+ (requerido por Vite 8)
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

La aplicación estará disponible en la URL que indique Vite (por defecto `http://localhost:5173`).

### Scripts disponibles

| Comando           | Descripción                                   |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Inicia el entorno de desarrollo con HMR       |
| `npm run build`   | Genera la versión de producción en `dist/`    |
| `npm run preview` | Previsualiza localmente el build de producción |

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
├── public/                 # Recursos estáticos (favicon, logo)
├── src/
│   ├── app/                # Componente raíz y configuración de rutas
│   ├── components/         # Componentes reutilizables de UI
│   ├── data/               # Constantes, textos y datos de la landing
│   ├── functions/          # Servicios de API y utilidades
│   ├── images/             # Ilustraciones e imágenes importadas
│   ├── pages/              # Vistas principales (Home, Login, Register, Profile, 404)
│   ├── store/              # Estado global con Zustand
│   ├── styles/             # Estilos globales y configuración de Tailwind
│   └── main.jsx            # Punto de entrada de la aplicación
├── index.html              # Plantilla HTML
├── vite.config.mjs         # Configuración de Vite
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

El build de producción usa la base `/vink/` (ver `vite.config.mjs`). Para publicar en GitHub Pages:

```bash
npm run build
npx gh-pages -d dist
```

---

Desarrollado por [Joaquín Nieva](https://github.com/joaquinnieva).
