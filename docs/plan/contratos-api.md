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

Esquema: `packages/shared/src/schemas/auth.ts`. Mock: MSW en `apps/web/src/mocks/` (T-201), con un
usuario de demostración (D-013). Con los mocks apagados y sin API, el formulario muestra el error de conexión.

Escenarios de prueba: `?mock-summary=auto|normal|empty|error` y `?mock-delay=<ms>|default` (ver `apps/web/src/mocks/README.md`).

Comportamiento del mock: C-31 acepta solo al usuario de demostración (otro correo o contraseña → 401
`INVALID_CREDENTIALS`); C-30 crea un usuario en memoria (el correo del usuario de demostración → 409
`EMAIL_TAKEN`); C-33 responde 401 si no hay sesión ficticia; C-32 la borra.

Forma de `AuthUser`:
```ts
{ id: string; name: string; email: string; baseCurrency: string }
```

| ID | Endpoint | Entrada | Respuesta | Errores | Estado |
|---|---|---|---|---|---|
| C-30 | `POST /api/auth/register` | `{ name, email, password }` | `{ user: AuthUser }` (201) + cookie de sesión | 400, 409 `EMAIL_TAKEN`, 429 | Con mock |
| C-31 | `POST /api/auth/login` | `{ email, password }` | `{ user: AuthUser }` (200) + cookie de sesión | 400, 401 `INVALID_CREDENTIALS`, 429 | Con mock |
| C-32 | `POST /api/auth/logout` | — | 204, borra la cookie | — | Con mock |
| C-33 | `GET /api/auth/me` | — | `{ user: AuthUser }` | 401 sin sesión | Con mock |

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

## Resumen (dashboard)

Esquema: `packages/shared/src/schemas/dashboard.ts` (T-202) · Mock: `apps/web/src/mocks/` (T-202).

| ID | Endpoint | Entrada | Respuesta | Errores | Estado |
|---|---|---|---|---|---|
| C-20 | `GET /api/dashboard/summary` | `?from=YYYY-MM-DD&to=YYYY-MM-DD` (opcional; por defecto el mes en curso según `monthStartDay`) | `DashboardSummary` | 400, 401, 500 | Con mock |

Todo lo calcula el backend con las fórmulas de `glosario.md`; el frontend solo lo muestra.
Montos en centavos (MXN, D-003). Porcentajes como número con 1 decimal (`12.5` = 12.5 %).

```ts
DashboardSummary {
  period: { from: string; to: string };            // fechas del periodo mostrado
  currency: string;                                // moneda principal (MXN)
  netWorth: {
    total: number;                                 // patrimonio neto = activos − pasivos
    assets: number;                                // suma de saldos positivos
    liabilities: number;                           // deudas (positivo)
    accounts: { id: string; name: string; type: AccountType; balance: number }[];
  };
  cashFlow: {
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;                            // puede ser negativo
    savingsRate: number | null;                    // null si no hubo ingresos
    incomeChange: number | null;                   // % vs periodo anterior; null sin datos previos
    expensesChange: number | null;
  };
  expensesByCategory: {                            // ordenado de mayor a menor
    categoryId: string; name: string; color: string | null; amount: number; share: number;
  }[];
  budgets: {
    id: string; categoryName: string; budgetedAmount: number; spentAmount: number;
    remainingAmount: number;                       // puede ser negativo (sobregasto)
    usage: number; status: BudgetStatus;           // on_track | warning | exceeded
  }[];
  trend: { date: string; income: number; expenses: number }[];   // un punto por día del periodo
  goals: {
    id: string; name: string; targetAmount: number; savedAmount: number;
    progress: number; deadline: string | null; status: GoalStatus;
  }[];
  recentTransactions: {                            // las 5 más recientes
    id: string; type: TransactionType; amount: number; date: string; description: string | null;
    categoryName: string | null; accountName: string; toAccountName: string | null; status: TransactionStatus;
  }[];
}
```

Reglas adicionales (T-202):
- `budgets[].status`: umbral de alerta por defecto 80 % (glosario): `on_track` < 80, `warning` de 80 a 100, `exceeded` > 100.
- `trend` trae un punto por día de **todo** el periodo, también en el caso vacío y en los días futuros (en 0).
- `expensesByCategory[].color` puede ser `null`; entonces la UI asigna la paleta de gráficas por posición.
- Usuario de demostración y datos: `apps/web/src/mocks/data/` (`buildDemoDashboardSummary`, `buildEmptyDashboardSummary`).

Casos que deben existir en el mock (para probar los estados de la pantalla):
- **Normal:** el usuario de demostración, con 4–6 cuentas (una tarjeta de crédito con saldo negativo),
  8+ categorías, presupuestos en los tres estados, 2–3 metas y movimientos de todo el mes.
- **Vacío:** usuario nuevo (creado con C-30): listas vacías y totales en 0, `savingsRate` y cambios en `null`.
- **Error:** forma de forzar un 500 para ver el estado de error.
- **Montos grandes:** al menos un saldo de 8 cifras (por ejemplo, $12,345,678.90).
