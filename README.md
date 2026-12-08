# Finance Web

Gestor de gastos personales: ayuda al usuario a **controlar**, **visualizar** y **dar seguimiento** a hacia dónde se dirige su dinero.

## Documentación

- [Glosario](glosario.md): lenguaje común del proyecto (UI, código, base de datos).
- [Stack tecnológico](stack-tecnologico.md): tecnologías elegidas, arquitectura y modelo de datos.

## Estructura

Monorepo con **pnpm workspaces** y **Turborepo**. El frontend y el backend son aplicaciones separadas:

```
finance_web/
├── apps/
│   ├── web/        # Frontend — Next.js (App Router) + Tailwind  → http://localhost:3000
│   └── api/        # Backend  — NestJS + Prisma                   → http://localhost:3001/api
│       └── prisma/ # Esquema y migraciones de PostgreSQL
├── packages/
│   └── shared/     # Tipos, enums, esquemas Zod y utilidades de dinero (usados por web y api)
├── docker-compose.yml  # PostgreSQL local
├── turbo.json
└── pnpm-workspace.yaml
```

## Requisitos

- Node.js 22+
- pnpm 11+
- Docker (para PostgreSQL local)

## Puesta en marcha

```bash
pnpm install                      # instala todo el monorepo
pnpm db:up                        # levanta PostgreSQL en Docker
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm --filter api db:migrate      # crea las tablas
pnpm dev                          # web + api + shared en modo desarrollo
```

## Scripts principales (desde la raíz)

| Script | Qué hace |
|---|---|
| `pnpm dev` | Arranca web, api y shared en paralelo |
| `pnpm dev:web` / `pnpm dev:api` | Arranca solo una de las apps |
| `pnpm build` | Compila todo el monorepo |
| `pnpm lint` / `pnpm test` | Lint y pruebas en todas las apps |
| `pnpm db:up` / `pnpm db:down` | Levanta / detiene PostgreSQL |
| `pnpm --filter api db:studio` | Abre Prisma Studio para ver los datos |
