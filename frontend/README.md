# Adelson Inmobiliaria — Frontend

Sitio público y panel administrativo construidos con React + Vite y desplegados en Cloudflare Workers.

## Desarrollo

```bash
npm install
npm run dev
```

El sitio público queda en `http://localhost:5173` y el panel en `http://localhost:5173/admin`.

Durante desarrollo, `/api` se proxya a `http://localhost:8080`. Para usar el backend de producción, definir `VITE_API_URL=https://adelson-backend.onrender.com` en `.env.development`.

## Build y deploy

```bash
npm run lint
npm run build
npm run deploy
```

El Worker (`worker/index.js`) hace tres cosas:

- Proxy de `/api/*` hacia Render con cookies first-party.
- Servicio de imágenes desde el binding R2 `IMAGES` en `/media/*`.
- Entrega de assets estáticos y fallback SPA.

R2 debe tener configurado CORS para permitir `PUT` desde el dominio del Worker y `http://localhost:5173`.

## Variables

- `VITE_API_URL`: vacío en producción para usar el proxy del Worker.
- Bucket R2: `adelson-inmuebles` (binding `IMAGES` en `wrangler.jsonc`).
