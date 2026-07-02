# ConstructPro — Construction Operations Management Platform

A multi-tenant SaaS platform for construction companies to manage projects, tasks, approvals, schedules, documents, photos, and reporting — replacing WhatsApp, phone calls, paper, and meetings.

## Monorepo Structure

```
construction-platform/
├── apps/
│   ├── web/          # Next.js web application (main client)
│   ├── mobile/       # React Native + Expo (iOS & Android)
│   └── desktop/      # Electron (Windows desktop wrapper)
├── packages/
│   ├── api/          # Typed API client for external consumers
│   ├── auth/         # Supabase authentication client (browser + server)
│   ├── config/       # Shared Tailwind CSS configuration
│   ├── database/     # Prisma schema, migrations, and client
│   ├── hooks/        # Shared React hooks
│   ├── i18n/         # Internationalization (en/fr/ar)
│   ├── types/        # Shared TypeScript domain types
│   ├── ui/           # Shared UI components (shadcn/ui based)
│   └── utils/        # Shared utility functions
├── docker/           # Docker Compose for local development
├── .github/          # GitHub Actions CI workflows
└── turbo.json        # Turborepo pipeline configuration
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Monorepo** | Turborepo + pnpm workspaces |
| **Web** | Next.js 15 (App Router), React 19, TypeScript |
| **Mobile** | React Native + Expo 52 |
| **Desktop** | Electron (wraps web app) |
| **Styling** | Tailwind CSS 3 + shadcn/ui |
| **Database** | PostgreSQL via Supabase |
| **ORM** | Prisma |
| **Auth** | Supabase Auth (JWT) |
| **API** | Next.js API Routes (REST) |
| **State** | TanStack Query + Zustand |
| **Forms** | React Hook Form + Zod |
| **i18n** | Custom i18n (en/fr/ar with RTL) |
| **CI/CD** | GitHub Actions + Vercel |

## Prerequisites

- **Node.js** >= 20.0.0
- **pnpm** >= 10.0.0
- **Docker** (for local PostgreSQL + Redis)

## Getting Started

```bash
# 1. Install dependencies
pnpm install

# 2. Generate Prisma client
pnpm db:generate

# 3. Start Docker services (PostgreSQL + Redis)
docker compose -f docker/docker-compose.yml up -d

# 4. Push database schema
pnpm db:push

# 5. Start development
pnpm dev

# The web app is now running at http://localhost:3000
```

## Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development mode |
| `pnpm build` | Build all apps and packages |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | Run TypeScript type checking across all packages |
| `pnpm format` | Format code with Prettier |
| `pnpm clean` | Clean all build outputs |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:push` | Push schema to database |
| `pnpm db:migrate` | Create a new migration |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm --filter @construction/web dev` | Run only the web app |
| `pnpm --filter @construction/web lint` | Lint only the web app |

## How to Add a New Module

1. **Create a new package** in `packages/<name>/` with its own `package.json`
2. **Name it** `@construction/<name>` and use `workspace:*` dependencies for internal packages
3. **Export** from `src/index.ts`
4. **Import** in apps via `@construction/<name>`
5. **Add to turbo.json** pipeline if it has build scripts

Example:

```bash
mkdir packages/my-module/src
cat > packages/my-module/package.json << EOF
{
  "name": "@construction/my-module",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": { ".": "./src/index.ts" },
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": { "typescript": "^5.7.3" }
}
EOF
```

## Coding Standards

### General
- **TypeScript** everywhere. No `any` unless absolutely necessary.
- **Strict mode** enabled. `noUncheckedIndexedAccess` is on.
- **No unused variables** — remove them.
- **Named exports** preferred over default exports.

### Naming
- **Files:** `kebab-case.ts` for utilities, `PascalCase.tsx` for components
- **Functions:** `camelCase`
- **Components:** `PascalCase`
- **Types/Interfaces:** `PascalCase`
- **Constants:** `UPPER_SNAKE_CASE` for magic constants
- **CSS classes:** Tailwind utility classes only. No custom CSS unless absolutely needed.

### Imports
- Use path aliases: `@/components/...` in `apps/web`
- Cross-package imports: `@construction/package-name`
- Group: third-party → internal packages → relative

### Components
- **Server Components** by default in Next.js App Router
- **Client Components** only when hooks, event handlers, or browser APIs are needed
- One component per file
- Export the component as named export

## Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready. Auto-deploys to Vercel. |
| `develop` | Integration branch. Feature branches merge here. |
| `feature/*` | New features. Branch from `develop`. |
| `fix/*` | Bug fixes. Branch from `develop`. |
| `chore/*` | Maintenance, dependencies, tooling. |

### Workflow

1. Create a branch: `feature/task-kanban` or `fix/approval-timeout`
2. Make changes, commit with conventional commits
3. Open a PR against `develop`
4. CI runs: lint → typecheck → build → test
5. Merge to `develop` after review
6. Release: merge `develop` → `main` → auto-deploy

## Environment Variables

Copy `.env.example` to `.env` and fill in values:

```bash
cp .env.example .env
```

Key variables needed:
- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase anonymous key
- `DATABASE_URL` — PostgreSQL connection string

## License

Private. All rights reserved.
