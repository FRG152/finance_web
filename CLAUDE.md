# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Finance Web es un gestor de gastos personales. Este monorepo usa pnpm y Turborepo. La documentación y la interfaz están en español; el código, en inglés.

**Comandos con `!`:** si el usuario ejecuta un comando de shell con `! …`, no lo comentes, no lo analices y no ejecutes nada más. Basta con la salida del comando, a menos que el usuario pida algo de forma explícita.

## Comandos

Se ejecutan desde la raíz:

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Arranca web (:3000), api (:3001/api) y shared en modo watch |
| `pnpm dev:web` / `pnpm dev:api` | Arranca solo una de las apps |
| `pnpm build` / `pnpm lint` / `pnpm test` | Compila, revisa estilo o prueba todo el monorepo |
| `pnpm --filter web lint` / `pnpm --filter web build` | Verificación del frontend; la web no tiene pruebas todavía |
| `pnpm --filter api test` | Pruebas unitarias del backend (Vitest, archivos `*.spec.ts` junto al código) |
| `pnpm --filter api exec vitest run src/ruta/archivo.spec.ts` | Una sola prueba |
| `pnpm --filter api test:e2e` | Pruebas e2e (`apps/api/test/`) |
| `pnpm db:up` / `pnpm db:down` | PostgreSQL en Docker |
| `pnpm --filter api db:migrate` / `db:studio` | Migraciones y Prisma Studio |

Para preparar el entorno, copia `apps/api/.env.example` a `apps/api/.env` y `apps/web/.env.example` a `apps/web/.env.local`.

`packages/shared` se compila a `dist/`, y web y api lo consumen desde ahí. Turbo lo compila antes con `dependsOn: ["^build"]`. Si cambias `shared` fuera de `pnpm dev`, ejecuta `pnpm --filter @finance/shared build` antes de compilar web o api.

## Arquitectura

- **`apps/web`**: Next.js 16 (App Router) con React 19, Tailwind 4, shadcn/ui (Base UI, estilo `base-nova`), TanStack Query, React Hook Form + Zod y Recharts. **Esta versión de Next tiene cambios incompatibles**: antes de escribir código, lee `apps/web/AGENTS.md` y la guía correspondiente en `node_modules/next/dist/docs/`.
- **`apps/api`**: NestJS + Prisma + PostgreSQL. Es un proyecto ESM: los imports relativos terminan en `.js` y los mocks de prueba usan `vi.fn()`. Ver `apps/api/AGENTS.md`. Los módulos existen pero todavía están vacíos; el backend real no se ha implementado.
- **`packages/shared`** (`@finance/shared`): esquemas Zod, tipos, enums y utilidades de dinero. Web y api validan con los mismos esquemas.

### Flujo de datos del frontend

- Todo acceso a datos pasa por `apps/web/src/lib/api.ts`. Usa una cookie httpOnly y lanza `ApiError` con `code` y `fields`, siguiendo la forma `{ error: { code, message, fields? } }`.
- Next.js nunca accede a la base de datos.
- **Mocks con MSW**: se activan con `NEXT_PUBLIC_USE_MOCKS=true` en `.env.local`, y después de cambiar la variable hay que reiniciar `pnpm dev`. Los handlers de `src/mocks/` responden en la misma URL y con la misma forma que la API real, así que las pantallas no cambian al apagarlos. `src/mocks/README.md` explica el usuario de demostración y los escenarios para probar estados.
- Los contratos de la API (C-xx) se documentan en `docs/plan/contratos-api.md` y se implementan como esquemas en `packages/shared`. Cuando exista el backend, debe cumplirlos tal cual.

## Reglas del dominio (no negociables)

- **Dinero**: enteros en **centavos**, siempre positivos. El signo lo da el `type` (`income | expense | transfer`), nunca un número negativo. No uses punto flotante.
- Toda tabla de datos tiene `userId`, y el backend filtra siempre por el usuario autenticado.
- El saldo se **calcula** a partir de las transacciones; nunca se edita a mano. Los saldos, presupuestos y reportes los calcula el backend, no el frontend.
- Una transferencia es un solo registro con `accountId` y `toAccountId`.
- Los nombres de la interfaz y del código siguen `glosario.md`.

## Diseño y planificación

- `docs/diseno/sistema-de-diseno.md` es la fuente de verdad visual. Los componentes usan solo los tokens de `globals.css` (`bg-card`, `text-income`…). Están prohibidos los colores sueltos y los valores arbitrarios de Tailwind (`bg-[#…]`, `p-[13px]`).
- `docs/plan/plan.md` contiene el plan vivo: tareas T-xxx y decisiones D-xxx. Antes de cambiar el comportamiento, revisa las decisiones; por ejemplo, el tema claro por defecto o los nombres de las pantallas.
- El trabajo se reparte entre sesiones de Claude Code con roles fijos: Planner, UX/UI y Frontend. Cada rol se carga con su skill: `/agente-planner`, `/agente-ux-ui` o `/agente-frontend`.
