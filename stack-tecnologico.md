# Stack tecnológico — Finance Web (Gestor de Gastos Personales)

Análisis y propuesta del stack para la aplicación descrita en [glosario.md](glosario.md).

**Requisitos de partida**
- Frontend principal: **Next.js**.
- **Backend propio** y **base de datos**.
- Dominio financiero: los montos deben ser exactos, los datos deben ser consistentes y privados por usuario, y hay procesos automáticos (transacciones recurrentes, alertas de presupuesto, recordatorios de pago).

---

## 1. Resumen de la propuesta

| Capa | Tecnología recomendada | Por qué |
|---|---|---|
| Lenguaje | **TypeScript** (front y back) | Un solo lenguaje y tipos compartidos entre las dos aplicaciones |
| Frontend | **Next.js (App Router)** + React | Requisito; Server Components, rutas, SSR |
| UI | **Tailwind CSS** + **shadcn/ui** | Componentes accesibles y personalizables, sin quedar atado a una librería cerrada |
| Gráficas | **Recharts** (vía los *charts* de shadcn/ui) | Dona, barras, líneas y áreas: cubre "¿a dónde se va mi dinero?" y las tendencias |
| Formularios | **React Hook Form** + **Zod** | Validación tipada y reutilizable |
| Estado del servidor en el cliente | **TanStack Query** | Caché, reintentos y actualizaciones optimistas al crear transacciones |
| Backend | **NestJS** (API REST) | Estructura modular (cuentas, transacciones, presupuestos…), inyección de dependencias, guards y tareas programadas integradas |
| ORM | **Prisma** | Esquema declarativo, migraciones y tipos generados |
| Base de datos | **PostgreSQL** | Relacional y transaccional (ACID), con el tipo `NUMERIC` para dinero y buenas agregaciones para reportes |
| Autenticación | **JWT en cookie httpOnly** emitido por el backend (Passport en NestJS) | El backend es la fuente de verdad del usuario; la cookie no es accesible desde JavaScript |
| Tareas programadas | **@nestjs/schedule** (al inicio) → **pg-boss** si hace falta una cola | Recurrentes, alertas y recordatorios sin añadir Redis al principio |
| Dinero | Montos en **centavos (`BIGINT`)** o `NUMERIC(14,2)` + **dinero.js** | Evita errores de punto flotante |
| Fechas | **date-fns** + **date-fns-tz** | Periodos, quincenas e inicio del mes financiero según la zona horaria del usuario |
| Monorepo | **pnpm** + **Turborepo** | Front, back y paquetes compartidos en un solo repositorio |
| Pruebas | **Vitest** (unitarias), **Supertest** (API), **Playwright** (E2E) | Cubre cálculos, endpoints y flujos completos |
| Calidad | **ESLint** + **Prettier** + **Husky/lint-staged** | Estilo uniforme y revisiones antes de cada commit |
| Entorno local | **Docker Compose** (PostgreSQL) | Mismo motor de base de datos en todas las máquinas |
| Despliegue | Front en **Vercel**; back en **Railway / Render / Fly.io**; BD en **Neon / Supabase / Railway** | Planes gratuitos o baratos para empezar |

---

## 2. Arquitectura

```mermaid
flowchart LR
    U[Usuario<br/>navegador] --> W[Next.js<br/>apps/web]
    W -- REST / JSON<br/>cookie httpOnly --> A[NestJS API<br/>apps/api]
    A -- Prisma --> DB[(PostgreSQL)]
    A --> J[Tareas programadas<br/>recurrentes · alertas · recordatorios]
    J --> DB
    S[packages/shared<br/>tipos + esquemas Zod] -.-> W
    S -.-> A
```

- **Next.js** se encarga de la interfaz: renderizado, navegación, formularios y gráficas. No accede directamente a la base de datos.
- **NestJS** concentra toda la lógica de negocio: cálculo de saldos, presupuestos, metas y reportes. Las fórmulas del glosario se implementan solo ahí.
- **packages/shared** contiene los esquemas Zod y los tipos (`Transaction`, `Budget`…), de modo que el frontend y el backend validan con las mismas reglas.

### ¿Por qué un backend separado y no solo las API Routes de Next.js?

Next.js puede servir de backend por sí solo con Route Handlers y Server Actions. Para este proyecto conviene separarlo porque:

1. **Hay procesos en segundo plano**: transacciones recurrentes, alertas y recordatorios. En un despliegue *serverless* de Next.js no hay un proceso que siga corriendo para ejecutarlos.
2. **Hay que poder abrir la API a otros clientes** (por ejemplo, una app móvil) sin reescribir la lógica.
3. **La lógica financiera queda aislada** y se puede probar sin la interfaz.
4. **Cada parte escala y se despliega por su cuenta.**

El costo es mantener dos aplicaciones y manejar CORS y cookies entre dominios. El monorepo y los tipos compartidos reducen ese costo.

---

## 3. Estructura del monorepo

```
finance_web/
├── apps/
│   ├── web/                 # Next.js (App Router)
│   │   ├── app/
│   │   │   ├── (auth)/      # login, registro
│   │   │   └── (dashboard)/ # dashboard, transacciones, cuentas,
│   │   │                    # presupuestos, metas, reportes, ajustes
│   │   ├── components/
│   │   └── lib/             # cliente de la API, hooks de TanStack Query
│   └── api/                 # NestJS
│       ├── src/
│       │   ├── auth/
│       │   ├── users/
│       │   ├── accounts/
│       │   ├── transactions/
│       │   ├── categories/
│       │   ├── tags/
│       │   ├── budgets/
│       │   ├── goals/
│       │   ├── recurring/
│       │   ├── reports/
│       │   └── notifications/
│       └── prisma/
│           └── schema.prisma
├── packages/
│   ├── shared/              # esquemas Zod, tipos, enums, utilidades de dinero
│   └── config/              # tsconfig y eslint compartidos
├── docker-compose.yml
├── turbo.json
├── pnpm-workspace.yaml
├── glosario.md
└── stack-tecnologico.md
```

---

## 4. Base de datos

### ¿Por qué PostgreSQL?

| Necesidad del dominio | Cómo la cubre PostgreSQL |
|---|---|
| Montos exactos | `NUMERIC(14,2)` o `BIGINT` en centavos |
| Una transferencia mueve dinero de dos cuentas a la vez | Transacciones ACID: si falla una parte, no se aplica ninguna |
| Reportes por categoría, mes y tendencia | `GROUP BY`, `date_trunc` y funciones de ventana |
| Categorías con subcategorías | Relación con `parentId` y consultas recursivas (`WITH RECURSIVE`) |
| Etiquetas libres y datos flexibles | Tablas intermedias o `JSONB` |
| Búsqueda por descripción | Índices `pg_trgm` o búsqueda de texto completo |

**Descartadas:** MongoDB, porque el dominio es muy relacional y depende de transacciones; MySQL, que es viable, pero PostgreSQL ofrece más funciones para análisis y es el estándar de los proveedores *serverless*.

### Modelo inicial (entidades del glosario)

```mermaid
erDiagram
    User ||--o{ Account : tiene
    User ||--o{ Category : define
    User ||--o{ Tag : define
    User ||--o{ Budget : define
    User ||--o{ SavingsGoal : define
    User ||--o{ RecurringTransaction : programa
    Account ||--o{ Transaction : registra
    Category ||--o{ Transaction : clasifica
    Category ||--o{ Category : subcategoria
    Category ||--o{ Budget : limita
    Transaction }o--o{ Tag : etiqueta
    RecurringTransaction ||--o{ Transaction : genera
    SavingsGoal ||--o{ Contribution : recibe
```

**Reglas de diseño**
- Todas las tablas de datos llevan `userId`, y el backend filtra **siempre** por el usuario autenticado.
- El `amount` es siempre positivo; el `type` (`income | expense | transfer`) indica el signo.
- Una transferencia se guarda como **un solo registro** con `accountId` (origen) y `toAccountId` (destino), o como dos registros enlazados. Hay que decidirlo antes de modelar.
- El saldo de una cuenta se **calcula** a partir de las transacciones. Se puede guardar en caché, pero nunca editarlo a mano: para corregirlo se usa un *ajuste de saldo*.
- Borrado lógico (`deletedAt`) en las transacciones.
- Índices en `(userId, date)` y `(userId, categoryId, date)` para el dashboard y los reportes.

---

## 5. Seguridad

Los datos financieros son sensibles. Esto es lo mínimo:

- Contraseñas con **argon2** (o bcrypt).
- JWT de acceso de corta duración y *refresh token* rotativo, ambos en **cookies httpOnly, Secure y SameSite**.
- **CORS** limitado al dominio del frontend.
- **Helmet** y **rate limiting** (`@nestjs/throttler`) en login y registro.
- Validación de toda entrada con Zod o `class-validator`.
- Autorización por recurso: un usuario nunca puede leer ni modificar el `id` de otro usuario.
- Secretos en variables de entorno y `.env` fuera del repositorio.
- HTTPS en producción y copias de seguridad automáticas de la base de datos.

---

## 6. Cómo cubre el stack las funciones del glosario

| Función | Dónde vive | Tecnología |
|---|---|---|
| Dashboard y gráfica de distribución | `web` + `reports` | Server Components, Recharts |
| Registro rápido de gastos | `web` + `transactions` | React Hook Form, Zod, TanStack Query (optimista) |
| Presupuestos con umbral de alerta | `budgets` + `notifications` | Consultas agregadas, tarea programada |
| Transacciones recurrentes y suscripciones | `recurring` | @nestjs/schedule / pg-boss |
| Recordatorios de pago | `notifications` | Tarea programada + correo (Resend) |
| Metas de ahorro | `goals` | Prisma |
| Importar CSV del banco | `web` + `transactions` | papaparse en el cliente, validación en la API |
| Exportar CSV, Excel o PDF | `reports` | csv-stringify, exceljs, @react-pdf/renderer |
| Multimoneda | `shared` + `transactions` | dinero.js, tabla de tipos de cambio |
| Inicio del mes financiero | `shared` | date-fns-tz |
| Modo oscuro y ocultar montos | `web` | next-themes, preferencia guardada en el perfil |

---

## 7. Alternativas consideradas

| Decisión | Alternativa | Cuándo elegirla |
|---|---|---|
| NestJS | **Fastify / Hono** | Si se busca un backend más ligero y menos estructurado |
| NestJS | **Next.js Route Handlers + Server Actions** (sin backend separado) | MVP muy rápido sin tareas en segundo plano ni otros clientes |
| Prisma | **Drizzle ORM** | Si se prefiere escribir algo más cercano a SQL y tener un cliente más liviano |
| JWT propio | **Better Auth / Auth.js** | Si se quiere login con Google u otros proveedores sin implementarlo a mano |
| PostgreSQL propio | **Supabase** | Base de datos, autenticación y almacenamiento de comprobantes en un solo servicio |
| @nestjs/schedule | **BullMQ + Redis** | Muchos usuarios y trabajos pesados con reintentos |

---

## 8. Siguientes pasos

1. Confirmar el stack (en especial NestJS y la autenticación propia).
2. Inicializar el monorepo (pnpm + Turborepo) con `apps/web`, `apps/api` y `packages/shared`.
3. Levantar PostgreSQL con Docker Compose y crear el primer `schema.prisma` a partir del glosario.
4. Implementar la autenticación (registro, login, sesión).
5. Primer flujo de punta a punta: **cuentas → transacciones → dashboard**.
6. Después: categorías y presupuestos, metas, recurrentes, reportes e importar/exportar.
