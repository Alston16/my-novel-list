# MyNovelList

A calm place to track the novels and webnovels you read. Built with Next.js, Neon Postgres, Drizzle and Better Auth.

## Run it locally

You need Node.js 22, a Neon database and a GitHub OAuth app.

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. `npm run db:migrate`, then `npm run db:seed`
4. `npm run dev`, then open <http://localhost:3000>

Sign in once, then make yourself an admin:

```sh
npm run admin:grant -- you@example.com
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm test` | Unit and database tests on an in-process Postgres |
| `npm run build`, then `npm run test:e2e` | Browser tests against the production build |
| `npm run db:generate` | Write a migration after a schema change |
| `npm run db:migrate` | Apply migrations |
| `npm run auth:generate` | Regenerate Better Auth's tables after changing its plugins |

The `db:migrate`, `db:seed` and `admin:grant` commands use `.env.local`. To use another database, name a file: `npm run db:seed -- --env .env.prod.local`.

Signed-in browser tests need a throwaway database. Put its `DATABASE_URL` in `.env.test.local`; without it, those tests are skipped.

On Vercel, each deployment applies pending migrations before it builds.
