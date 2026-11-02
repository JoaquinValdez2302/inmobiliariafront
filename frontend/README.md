# Adelson Frontend

Sitio público en React + Vite que consume la API en Go de `adelson-backend`.

## Desarrollo

```bash
npm install
npm run dev
```

Por defecto usa `VITE_API_URL=http://localhost:8080` desde `.env.development`. Vite también proxya `/api` hacia `http://localhost:8080`.

## Build

```bash
npm run build
```

## Deploy en Cloudflare Workers

El proyecto usa Workers Static Assets con fallback SPA definido en `wrangler.jsonc`.

```bash
npm run deploy
```

El build de producción toma `VITE_API_URL` desde `.env.production` (`https://adelson-backend.onrender.com`). La URL pública esperada es `https://inmobiliariafront.joaquinr-val.workers.dev`.

Recordar agregar ese dominio a `ALLOWED_ORIGINS` en el backend.
