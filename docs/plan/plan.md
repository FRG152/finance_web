# Plan — Finance Web

Plan vivo del proyecto. Lo mantiene el agente Planner.
Estados: **Pendiente**, **En curso**, **Bloqueada**, **Hecha**.

## Objetivo actual
Dejar el tema **claro por defecto** y construir los formularios de **Inicio de sesión** y **Crear usuario**.
Los mocks y el recorrido Cuentas → Transacciones → Dashboard quedan para después (decisión del usuario, 2026-12-08).

## Fases
| Fase | Contenido | Estado |
|---|---|---|
| 0. Bases | Sistema de diseño v0.2, tema claro por defecto, componentes de formulario | Hecha |
| 1. Autenticación (UI) | Inicio de sesión y Crear usuario | Hecha (falta la API real) |
| 2. Primer recorrido | Capa de datos, layout, Cuentas → Transacciones → Dashboard | Pendiente (pospuesta) |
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
| T-011 a T-013 | Dashboard: contrato, diseño, pantalla | Frontend, UX/UI |

### Pendientes para agentes que aún no existen
- **Pendiente: Backend** — implementar C-30 y C-31 validando con `loginSchema` y `registerSchema` de `@finance/shared`. El login fallido debe responder 401 con código `INVALID_CREDENTIALS` (no `UNAUTHORIZED`): el frontend depende de ese código. Luego, los contratos de cuentas.
- **Pendiente: Testing** — pruebas de los esquemas de autenticación y de los formularios.
- **Pendiente: Reviewer** — revisar T-104 (formularios de autenticación).

## Decisiones

| ID | Fecha | Decisión | Estado |
|---|---|---|---|
| D-001 | 2026-12-08 | Cómo implementar los mocks (MSW o adaptador propio) | Pospuesta |
| D-002 | 2026-12-08 | ¿Una cuenta puede empezar con deuda (saldo inicial negativo)? | Pospuesta |
| D-003 | 2026-12-08 | ¿Una sola moneda (MXN) o varias en el primer recorrido? | Pospuesta |
| D-004 | 2026-12-08 | Los montos viajan en JSON como enteros en centavos (`number`). | Tomada |
| D-005 | 2026-12-08 | Una transferencia es un solo registro con `accountId` y `toAccountId`. | Tomada |
| D-006 | 2026-12-08 | El saldo lo calcula el backend; el frontend no lo calcula. | Tomada |
| D-007 | 2026-12-08 | Mocks y recorrido de cuentas se posponen; primero tema claro y autenticación. | Tomada (usuario) |
| D-008 | 2026-12-08 | La web abre en **tema claro por defecto**; no sigue el tema del sistema operativo. El oscuro queda disponible para un selector futuro. | Tomada (usuario) |
| D-009 | 2026-12-08 | Las pantallas se llaman **"Inicio de sesión"** y **"Crear usuario"**. "Cuenta" queda reservada para las cuentas de dinero del glosario. | Tomada (usuario) |
| D-010 | 2026-12-08 | Reglas de contraseña: mínimo 8 caracteres, máximo 72. Después de crear el usuario entra directo al Resumen. | Tomada (usuario) |
| D-011 | 2026-12-08 | Instalar shadcn/ui, next-themes, react-hook-form y @hookform/resolvers en `apps/web`. | Tomada (usuario) |
| D-012 | 2026-12-08 | Librería base de shadcn: **Base UI** (`base-nova`, ya en `components.json`). | Tomada (usuario) |
