# Contratos de la API — Finance Web

Contratos de datos acordados entre el frontend y el futuro backend. Lo mantiene el agente Planner.
Los esquemas Zod y los tipos viven en `packages/shared`; este documento es la referencia legible.

Estado de cada contrato: **Borrador** (en discusión), **Acordado**, **Con mock**, **Implementado** (API real).

## Reglas comunes
- Base: `/api`. La sesión viaja en una cookie httpOnly; todo pertenece al usuario autenticado.
- Montos: **enteros en centavos**, en JSON como `number`. El `amount` de una transacción es siempre positivo;
  el `type` (`income | expense | transfer`) indica si suma o resta.
- Saldos (`balance`): los calcula el backend. Pueden ser negativos (por ejemplo, una tarjeta de crédito).
- Fechas: `date` como `YYYY-MM-DD`; marcas de tiempo (`createdAt`, `updatedAt`) en ISO 8601.
- Monedas: código ISO 4217 de 3 letras (`MXN`, `USD`).
- Listas: `{ "data": [...] }`. Listas paginadas: `{ "data": [...], "nextCursor": string | null }`.
- Errores: código HTTP + cuerpo
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "Texto para mostrar", "fields": { "name": "Requerido" } } }
  ```
  Códigos: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `NOT_FOUND` (404), `CONFLICT` (409), `INTERNAL_ERROR` (500).

## Autenticación

Esquema: `packages/shared/src/schemas/auth.ts`. Sin mock por ahora (D-007): si la API no responde,
el formulario muestra el error de conexión.

Forma de `AuthUser`:
```ts
{ id: string; name: string; email: string; baseCurrency: string }
```

| ID | Endpoint | Entrada | Respuesta | Errores | Estado |
|---|---|---|---|---|---|
| C-30 | `POST /api/auth/register` | `{ name, email, password }` | `{ user: AuthUser }` (201) + cookie de sesión | 400, 409 `EMAIL_TAKEN`, 429 | Borrador |
| C-31 | `POST /api/auth/login` | `{ email, password }` | `{ user: AuthUser }` (200) + cookie de sesión | 400, 401 `INVALID_CREDENTIALS`, 429 | Borrador |
| C-32 | `POST /api/auth/logout` | — | 204, borra la cookie | — | Borrador (futuro) |
| C-33 | `GET /api/auth/me` | — | `{ user: AuthUser }` | 401 | Borrador (futuro) |

Reglas:
- `name`: 1–60 caracteres, sin espacios al inicio o al final. `email`: válido, se guarda en minúsculas.
  `password`: al crear usuario, 8–72 caracteres (D-010); al iniciar sesión, solo obligatoria y máximo 72. No se recorta.
- Los mensajes de error siguen las tablas de `docs/diseno/sistema-de-diseno.md` §6.5.
- `baseCurrency` en `AuthUser`: código ISO 4217 de 3 letras (ver reglas comunes). Se ajusta en T-104.
- El backend debe validar C-30 y C-31 con `loginSchema` y `registerSchema` de `@finance/shared`.
- El 401 del login no dice si el correo existe: "Correo o contraseña incorrectos".
- 429 `RATE_LIMITED`: demasiados intentos; se muestra "Espera un momento e inténtalo de nuevo".
- Nuevos códigos de error: `EMAIL_TAKEN` (409), `INVALID_CREDENTIALS` (401), `RATE_LIMITED` (429).

## Cuentas

Esquema: `packages/shared/src/schemas/account.ts` · Mock: según D-001.

Forma de `Account`:
```ts
{
  id: string;
  name: string;            // 1–60 caracteres
  type: AccountType;       // cash | bank | credit_card | savings | investment | digital_wallet
  currency: string;        // ISO 4217
  initialBalance: number;  // centavos (signo según D-002)
  balance: number;         // centavos, calculado por el backend
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}
```

| ID | Endpoint | Entrada | Respuesta | Errores | Estado |
|---|---|---|---|---|---|
| C-01 | `GET /api/accounts` | `?includeArchived=true` (opcional, por defecto `false`) | `{ data: Account[] }` | 401 | Borrador |
| C-02 | `GET /api/accounts/:id` | — | `Account` | 401, 404 | Borrador |
| C-03 | `POST /api/accounts` | `{ name, type, currency?, initialBalance? }` | `Account` (201) | 400, 401, 409 (nombre repetido) | Borrador |
| C-04 | `PATCH /api/accounts/:id` | `{ name?, type?, currency? }` | `Account` | 400, 401, 404, 409 | Borrador |
| C-05 | `PATCH /api/accounts/:id/archive` | `{ isArchived: boolean }` | `Account` | 401, 404 | Borrador |

Notas:
- `initialBalance` no se edita después de crear la cuenta; para corregir el saldo se usa un *ajuste de saldo*.
- No hay borrado de cuentas en esta fase: se archivan.

## Transacciones (se detalla en T-008)

| ID | Endpoint | Estado |
|---|---|---|
| C-10 | `GET /api/transactions` (filtros y paginación por cursor) | Borrador |
| C-11 | `GET /api/transactions/:id` | Borrador |
| C-12 | `POST /api/transactions` (esquema ya existe: `createTransactionSchema`) | Borrador |
| C-13 | `PATCH /api/transactions/:id` | Borrador |
| C-14 | `DELETE /api/transactions/:id` (borrado lógico) | Borrador |

## Dashboard (se detalla en T-011)

| ID | Endpoint | Estado |
|---|---|---|
| C-20 | `GET /api/reports/summary?from=&to=` (ingresos, gastos, balance del periodo, saldo total, gasto por categoría) | Borrador |
