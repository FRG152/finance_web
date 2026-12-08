# Plan — Finance Web

Plan vivo del proyecto. Lo mantiene el agente Planner.
Estados: **Pendiente**, **En curso**, **Bloqueada**, **Hecha**.

## Objetivo actual
Construir el frontend (`apps/web`) con **datos simulados (mocks)** que respetan los contratos de
`docs/plan/contratos-api.md`, de modo que el backend pueda llegar después sin rehacer pantallas.

## Fases
| Fase | Contenido | Estado |
|---|---|---|
| 0. Bases | Sistema de diseño, capa de datos con mocks, layout y navegación | En curso |
| 1. Primer recorrido | Cuentas → Transacciones → Dashboard | Pendiente |
| 2. Organización y control | Categorías, presupuestos, metas | Pendiente |
| 3. Automatización y análisis | Recurrentes, reportes | Pendiente |
| 4. Backend real | API NestJS que cumple los contratos; apagar mocks | Pendiente: Backend |

## Tareas

| ID | Tarea | Responsable | Depende de | Paralelo con | Estado |
|---|---|---|---|---|---|
| T-001 | Sistema de diseño: tokens, tema claro/oscuro, componentes base y `sistema-de-diseno.md` | UX/UI | ninguna | T-002, T-003 | Pendiente |
| T-002 | Capa de datos: `api.ts`, TanStack Query e interruptor de mocks | Frontend | D-001 | T-001 | Bloqueada (espera D-001) |
| T-003 | Contrato de cuentas en `packages/shared` (esquemas Zod) + datos de mock | Frontend | T-002 | T-001 | Pendiente |
| T-004 | Diseño del layout y la navegación (escritorio y móvil) | UX/UI | T-001 | T-003 | Pendiente |
| T-005 | Implementar layout y navegación | Frontend | T-004 | — | Pendiente |
| T-006 | Diseño de la pantalla Cuentas (lista, estados, formulario) | UX/UI | T-001 | T-003, T-005 | Pendiente |
| T-007 | Pantalla Cuentas con mocks (listar, crear, editar, archivar) | Frontend | T-003, T-005, T-006 | — | Pendiente |
| T-008 | Contrato de transacciones (C-10 a C-14) + mocks | Frontend | T-003 | T-006, T-007 | Pendiente |
| T-009 | Diseño de la pantalla Transacciones y del registro rápido | UX/UI | T-001 | T-007, T-008 | Pendiente |
| T-010 | Pantalla Transacciones con mocks | Frontend | T-008, T-009 | — | Pendiente |
| T-011 | Contrato del resumen del dashboard + mocks | Frontend | T-008 | T-010 | Pendiente |
| T-012 | Diseño del dashboard | UX/UI | T-001 | T-010, T-011 | Pendiente |
| T-013 | Dashboard con mocks | Frontend | T-011, T-012 | — | Pendiente |

Los encargos se escriben cuando sus dependencias están por terminar, para que lleven el contexto al día.

### Pendientes para agentes que aún no existen
- **Pendiente: Backend** — implementar en `apps/api` cada contrato de `contratos-api.md` (empezando por C-01 a C-05).
- **Pendiente: Testing** — pruebas de los esquemas de `packages/shared` y de los flujos Cuentas → Transacciones → Dashboard.
- **Pendiente: Reviewer** — revisar T-002 (capa de datos) y la primera pantalla (T-007).

## Decisiones

| ID | Fecha | Decisión | Estado |
|---|---|---|---|
| D-001 | 2026-12-08 | Cómo implementar los mocks (MSW o adaptador propio en `api.ts`) | Pendiente: usuario |
| D-002 | 2026-12-08 | ¿Una cuenta puede empezar con deuda (saldo inicial negativo, p. ej. tarjeta de crédito)? | Pendiente: usuario |
| D-003 | 2026-12-08 | ¿El primer recorrido maneja una sola moneda (MXN) o varias? | Pendiente: usuario |
| D-004 | 2026-12-08 | Los montos viajan en JSON como **enteros en centavos** (`number`), aunque en la BD sean `BigInt`. | Tomada (ya está en `packages/shared`) |
| D-005 | 2026-12-08 | Una transferencia es **un solo registro** con `accountId` (origen) y `toAccountId` (destino). | Tomada (ya está en `schema.prisma`) |
| D-006 | 2026-12-08 | El saldo (`balance`) lo calcula el backend y viene en la respuesta; el frontend no lo calcula. | Tomada |
| D-007 | 2026-12-08 | Mientras haya mocks, se asume un usuario con sesión iniciada; login y registro se planifican con el Backend. | Tomada |
