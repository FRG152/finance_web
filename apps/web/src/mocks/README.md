# Mocks (MSW)

Mientras no exista el backend, la web puede usar **datos ficticios** con
[MSW](https://mswjs.io) (D-001). Los handlers responden en la misma URL que `src/lib/api.ts`
(`NEXT_PUBLIC_API_URL`) y con la forma exacta de `docs/plan/contratos-api.md`, así que las pantallas
no cambian al pasar a la API real.

## Encender y apagar

En `apps/web/.env.local`:

```env
NEXT_PUBLIC_USE_MOCKS=true   # mocks encendidos
NEXT_PUBLIC_USE_MOCKS=false  # API real; MSW ni siquiera se descarga
```

Después de cambiarla, **reinicia `pnpm dev`** (Next.js lee la variable al compilar).

Con los mocks encendidos, la app se pinta de inmediato y cada petición de `api()` espera a que el
Service Worker (`public/mockServiceWorker.js`) esté listo (`whenMocksReady` en `config.ts`). Si actualizas `msw`, regenera el worker con `npx msw init public`.

## Usuario de demostración

| Campo | Valor |
|---|---|
| Correo | `demo@financeweb.test` |
| Contraseña | `Demo12345` |

- **Inicio de sesión** (C-31) solo acepta a este usuario; cualquier otro correo o contraseña responde
  401 `INVALID_CREDENTIALS`.
- **Crear usuario** (C-30) crea el usuario en los mocks y abre su sesión. El correo del usuario de
  demostración (o uno ya creado) responde 409 `EMAIL_TAKEN`.
- Un usuario nuevo ve el **Resumen vacío**; el de demostración ve el **Resumen normal**.

La sesión ficticia y los usuarios creados se guardan en `localStorage` (claves `finance:mock-*`), así
que sobreviven al recargar. Para empezar de cero: cierra sesión o borra esas claves desde las
herramientas del navegador.

## Escenarios para probar estados

Se activan con parámetros en la URL de cualquier página; el valor se guarda en `localStorage` y sigue
activo hasta que lo cambies.

| Parámetro | Valores | Efecto |
|---|---|---|
| `mock-summary` | `auto` (por defecto) · `normal` · `empty` · `error` | Respuesta del Resumen (C-20). `auto`: normal para el usuario de demostración y vacío para los demás. `error`: 500 `INTERNAL_ERROR` |
| `mock-delay` | milisegundos · `default` | Demora de **todas** las respuestas. Por defecto 600 ms |

Ejemplos:

- `/dashboard?mock-summary=error`: fuerza el error del Resumen.
- `/dashboard?mock-delay=3000`: 3 s de carga para revisar los skeletons.
- `/dashboard?mock-summary=auto&mock-delay=default`: vuelve a lo normal.

## Archivos

| Archivo | Qué contiene |
|---|---|
| `config.ts` | Interruptor `USE_MOCKS` y `whenMocksReady` (la promesa que espera `api()`) |
| `browser.ts` | Arranque de MSW (`startMocks`). `src/app/providers.tsx` lo importa de forma dinámica solo en el navegador; `next.config.ts` tiene un alias de `msw/browser` para que el servidor compile |
| `handlers.ts` | Handlers de C-30, C-31, C-32, C-33 y C-20 |
| `store.ts` | Sesión ficticia, usuarios creados y escenarios (`localStorage`) |
| `data/` | Usuario de demostración y resúmenes "normal" y "vacío" |
