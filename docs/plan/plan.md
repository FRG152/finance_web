# Plan — Finance Web

Plan vivo del proyecto. Lo mantiene el agente Planner.
Estados: **Pendiente**, **En curso**, **Bloqueada**, **Hecha**.

## Objetivo actual
Construir el **Resumen** (`/dashboard`, el home) con tarjetas y gráficas alimentadas por **datos ficticios**
(MSW, D-001), y un **usuario de demostración** que pueda iniciar sesión con los mocks y entrar al Resumen.

## Fases
| Fase | Contenido | Estado |
|---|---|---|
| 0. Bases | Sistema de diseño v0.2, tema claro por defecto, componentes de formulario | Hecha |
| 1. Autenticación (UI) | Inicio de sesión y Crear usuario | Hecha (falta la API real) |
| 2. Resumen con datos ficticios | Mocks (MSW), sesión de demostración, layout de la app y Resumen | Hecha (falta la prueba en Chrome) |
| 2b. Recorrido de datos | Cuentas → Transacciones | Pendiente |
| 3. Organización y control | Categorías, presupuestos, metas | Pendiente |
| 4. Automatización y análisis | Recurrentes, reportes | Pendiente |
| 5. Backend real | API NestJS que cumple los contratos | Pendiente: Backend |

## Tareas actuales

| ID | Tarea | Responsable | Depende de | Enviada | Estado |
|---|---|---|---|---|---|
| T-001 | Sistema de diseño: guía v0.1.1 y tokens en `globals.css` | UX-UI | ninguna | — | Hecha |
| T-101 | Instalar shadcn/ui y next-themes; tema claro por defecto | Frontend | ninguna | 2026-12-08 (a mano) | Hecha (revisada: lint y build pasan) |
| T-102 | Guía (tema claro, base de shadcn), componentes de formulario y diseño de Inicio de sesión y Crear usuario | UX-UI | T-101, D-012 | 2026-12-08 a UX/UI | Hecha (revisada: lint y build pasan; guía v0.2) |
| T-103 | Esquemas Zod de autenticación en `packages/shared` | Frontend | ninguna | 2026-12-08 a Frontend | Hecha (revisada: build pasa, validaciones comprobadas) |
| T-104 | Formularios de Inicio de sesión y Crear usuario; portada con "Crear usuario" (D-009) | Frontend | T-102, T-103 | 2026-12-08 a Frontend | Hecha (revisada: build y lint pasan) |

### Fase 2 — Resumen con datos ficticios

| ID | Tarea | Responsable | Depende de | Enviada | Estado |
|---|---|---|---|---|---|
| T-203 | Recharts y componentes del Resumen (Money, StatCard, Delta, StatusBadge, EmptyState, ErrorState, Skeleton, ChartContainer) + textos y estados del Resumen en la guía | UX/UI | ninguna | 2026-12-08 a UX/UI | Hecha (revisada: lint y build pasan; guía v0.3) |
| T-201 | Mocks con MSW, interruptor, TanStack Query, auth ficticia con usuario de demostración y protección de las rutas de (dashboard) | Frontend | T-203, T-202 | 2026-12-08 a Frontend | Hecha (revisada: lint y build pasan; falta probar en navegador con Service Worker, se hace con T-205) |
| T-202 | Contrato C-20 (Resumen) en `packages/shared` + datos ficticios con casos normal, vacío, error y montos grandes | Frontend | ninguna | 2026-12-08 a Frontend | Hecha (revisada: build, lint y tsc pasan) |
| T-204 | Layout de la app (§6.1): barra superior, navegación inferior en móvil, menú del avatar con "Cerrar sesión" | Frontend | T-201, T-203 | 2026-12-08 a Frontend | Hecha (revisada: lint y build pasan) |
| T-205 | Página Resumen con los datos de C-20 y sus estados de carga, vacío y error | Frontend | T-202, T-204 | 2026-12-08 a Frontend | Hecha (revisada: lint y build pasan; falta la prueba del usuario en Chrome con MSW real) |
| T-206 | Revisar y documentar en §6.1 las decisiones visuales del layout de T-204 | UX/UI | T-204 | 2026-12-08 a UX/UI | Hecha (revisada: lint pasa; guía v0.4; build se comprueba con T-205) |

Orden: T-203 y T-201 tocan `apps/web/package.json`, así que van una después de otra. T-202 se adelantó
(solo `packages/shared` y `apps/web/src/mocks/data/`). Frontend: T-202 → T-201 → T-204 → T-205.

Notas para T-204 y T-205 (de T-203): `PrivacyToggle` va en la barra superior; el saludo y `lastDate`
(hoy, en la zona del usuario) se calculan fuera del render; antes del cálculo, el saludo es "Hola, {nombre}".

Notas de T-101: shadcn se configuró a mano (`components.json`, `cn()`), porque `shadcn init` reescribía los
tokens. Los imports `tw-animate-css` y `shadcn/tailwind.css` se agregan con el primer componente de Base UI que los necesite (decisión de UX-UI en T-102).

## Tareas pospuestas
| ID | Tarea | Responsable |
|---|---|---|
| T-002 | Capa de datos: `api.ts`, TanStack Query e interruptor de mocks (espera D-001) | Frontend |
| T-003 | Contrato de cuentas en `packages/shared` + mocks | Frontend |
| T-004 / T-005 | Layout y navegación: diseño / implementación | UX/UI → Frontend |
| T-006 / T-007 | Pantalla Cuentas: diseño / implementación | UX/UI → Frontend |
| T-008 a T-010 | Transacciones: contrato, diseño, pantalla | Frontend, UX/UI |
| T-011 a T-013 | Dashboard: reemplazadas por la fase 2 (T-201 a T-205) | — |
| T-207 | Registro rápido: el [+] abre un Drawer para crear una transacción | UX/UI → Frontend |
| T-208 | Botón de notificaciones (cuando existan las alertas de presupuesto) | UX/UI → Frontend |
| T-105 | Portada (`/`) con el estilo nuevo; corregir "a hacia dónde" (también en `glosario.md`) | UX/UI → Frontend |

### Pendientes para agentes que aún no existen
- **Pendiente: Backend** — implementar C-30 y C-31 validando con `loginSchema` y `registerSchema` de `@finance/shared`. El login fallido debe responder 401 con código `INVALID_CREDENTIALS` (no `UNAUTHORIZED`): el frontend depende de ese código. Luego, los contratos de cuentas.
- **Pendiente: Backend** — C-33 sin sesión debe responder 401 (no 404): el frontend lo trata como "sin sesión".
- **Pendiente: Backend** — agregar `timezone` a `AuthUser` (C-33) para que el saludo y "hoy" usen la zona del usuario y no la del navegador.
- **Pendiente: Testing** — prueba de punta a punta del Resumen con MSW real (inicio de sesión, escenarios, cerrar sesión).
- **Pendiente: Testing** — pruebas de los esquemas de autenticación y de los formularios.
- **Pendiente: Reviewer** — revisar T-104 (formularios de autenticación).

## Decisiones

| ID | Fecha | Decisión | Estado |
|---|---|---|---|
| D-001 | 2026-12-08 | Mocks con **MSW** (Mock Service Worker), encendidos con `NEXT_PUBLIC_USE_MOCKS=true`. Al apagarlos, las mismas peticiones van a la API real. | Tomada (usuario) |
| D-002 | 2026-12-08 | ¿Una cuenta puede empezar con deuda (saldo inicial negativo)? | Pospuesta |
| D-003 | 2026-12-08 | Por ahora **solo MXN**: todas las cuentas y totales en pesos mexicanos. | Tomada (usuario) |
| D-004 | 2026-12-08 | Los montos viajan en JSON como enteros en centavos (`number`). | Tomada |
| D-005 | 2026-12-08 | Una transferencia es un solo registro con `accountId` y `toAccountId`. | Tomada |
| D-006 | 2026-12-08 | El saldo lo calcula el backend; el frontend no lo calcula. | Tomada |
| D-007 | 2026-12-08 | Mocks y recorrido de cuentas se posponen; primero tema claro y autenticación. | Tomada (usuario) |
| D-008 | 2026-12-08 | La web abre en **tema claro por defecto**; no sigue el tema del sistema operativo. El oscuro queda disponible para un selector futuro. | Tomada (usuario) |
| D-009 | 2026-12-08 | Las pantallas se llaman **"Inicio de sesión"** y **"Crear usuario"**. "Cuenta" queda reservada para las cuentas de dinero del glosario. | Tomada (usuario) |
| D-010 | 2026-12-08 | Reglas de contraseña: mínimo 8 caracteres, máximo 72. Después de crear el usuario entra directo al Resumen. | Tomada (usuario) |
| D-011 | 2026-12-08 | Instalar shadcn/ui, next-themes, react-hook-form y @hookform/resolvers en `apps/web`. | Tomada (usuario) |
| D-012 | 2026-12-08 | Librería base de shadcn: **Base UI** (`base-nova`, ya en `components.json`). | Tomada (usuario) |
| D-013 | 2026-12-08 | Con mocks, existe un **usuario de demostración** (datos en `apps/web/src/mocks/data/`). La sesión ficticia vive en el navegador solo mientras los mocks están encendidos. | Tomada (pedido del usuario) |
| D-014 | 2026-12-08 | El home es el **Resumen** (`/dashboard`) y muestra el **mes en curso**. El filtro de periodo queda para después. | Tomada |
