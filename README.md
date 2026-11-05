# Frontend · Sitio público

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui (Radix).

## Comandos

| Comando | Uso |
|---|---|
| `npm install` | Instalar dependencias |
| `npm run dev` | Servidor de desarrollo en http://localhost:3000 |
| `npm run build` | Build de producción |
| `npm run start` | Servir el build de producción |
| `npm run lint` | ESLint |

## Configuración

Copia `.env.example` a `.env.local` y ajusta los valores. El nombre comercial se define con `NEXT_PUBLIC_BRAND_NAME`; los datos de contacto vacíos no se muestran en el sitio.

## Estructura

- `src/app` — rutas (App Router). Las páginas públicas están en el grupo `(site)`.
- `src/components` — `layout`, `home`, `cards`, `shared`, `ui` (shadcn), `forms`.
- `src/data` — contenido inicial tipado (se migrará a la API de Laravel en la fase 4).
- `src/lib` — configuración de marca y utilidades.
- `src/types` — tipos de dominio.

Arquitectura y sistema de diseño: [`../docs`](../docs).
