# Naada Rekha

Event website and ticketing project. The root `index.html` is the approved standalone design reference. The Next.js App Router serves that UI through a temporary React compatibility layer. NestJS/Fastify owns the prelaunch REST API and Prisma owns MySQL persistence.

## Local setup

1. Use Node.js from `.nvmrc` and pnpm from `package.json`. Run `pnpm install --frozen-lockfile`.
2. Provision isolated MySQL 8 and Redis instances. Export the variables in [.env.example](.env.example) with local values, including a generated rate-limit secret. Run `pnpm --filter @naada/api migrate:deploy`.
3. Run `pnpm dev`. Open `http://localhost:3000`. The API defaults to port 4000.

Run `pnpm build`, `pnpm typecheck` and `pnpm test` for local checks. See [handover](docs/HANDOVER.md) and [launch gates](docs/DEPLOYMENT.md) before using a public environment.
