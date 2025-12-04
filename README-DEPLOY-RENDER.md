# Despliegue del backend en Render

Instrucciones mínimas para desplegar el backend (Express + Mongoose) en Render.

1) Asegura que tu repo contiene la carpeta `server/` con `package.json` y `index.js`.

2) No subas credenciales en `server/.env`. Usa `server/.env.example` como referencia.

3) Conecta tu repo a Render y crea un nuevo **Web Service**:
   - Repo: selecciona el repo y la carpeta `server` como el root si usas monorepo.
   - Branch: `main` (o el que uses).
   - Build command: `npm install`
   - Start command: `npm start`

4) En Settings → Environment → Environment Variables añade:
   - `MONGODB_URI` : tu cadena completa de conexión a MongoDB Atlas (por ejemplo `mongodb+srv://usuario:pass@cluster.../esp32db?...`).
   - `PORT` (opcional) : Render asigna puerto automáticamente, no es necesario, pero puedes poner `3000` para pruebas.

5) Push a `main`. Render desplegará automáticamente (o haz deploy manual desde el panel).

6) Verifica logs en Render si hay errores (conexión Mongo, variables de entorno, etc.).

7) Pruebas rápidas (desde tu terminal):
```
curl https://<tu-servicio>.onrender.com/api/update-interval
curl -X POST https://<tu-servicio>.onrender.com/api/telemetry -H "Content-Type: application/json" -d '{"temp":25.2,"hum":60.3,"timestamp":"2025-12-04T15:00:00Z"}'
```

Notas:
- No dejes la URI con credenciales en el repo.
- Si usas MongoDB Atlas, asegúrate de permitir el acceso desde Render (ajusta IP whitelist o permite 0.0.0.0/0 para pruebas).
- Si tu servicio es parte de un monorepo, en Render puedes usar `Root Directory` para indicar `server/`.
