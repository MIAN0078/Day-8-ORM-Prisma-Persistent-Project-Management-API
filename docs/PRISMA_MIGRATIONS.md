# Prisma migrations and database lifecycle

The committed SQL migration is the versioned schema history. `prisma migrate dev` is for local development; production environments apply reviewed migrations with `prisma migrate deploy`. Do not use `db push` as a replacement for migrations in this project.

## Windows CMD workflow

```cmd
copy .env.example .env
notepad .env
npm install
docker compose up -d
npm run db:generate
npm run db:migrate:status
npm run db:migrate:dev
npm run db:seed
```

For a new schema change:

1. Edit `prisma/schema.prisma`.
2. Create and inspect a migration with `npx prisma migrate dev --name describe_change`.
3. Commit both schema and generated migration SQL.
4. Review the SQL for locking, data-loss, and backfill implications.
5. In deployment, set `DATABASE_URL`, run `npm run db:migrate:deploy`, then deploy the application.

Use an expand/backfill/contract sequence for changes that cannot safely be applied in one step. Take and verify backups before production migration. Never put a production URL or credential into source control.

## Seed lifecycle

`npm run db:seed` runs `prisma/seed.ts`. Its stable UUIDs and `upsert` operations make it safe to rerun. It creates five users, three projects, fifteen tasks, and five memberships for every project. PostgreSQL is exposed on localhost port `55434` by default; change `POSTGRES_PORT` and the port in `DATABASE_URL` together if needed.

## Lifecycle and health

Nest's `PrismaService` connects during module initialization, disconnects during shutdown, and Nest shutdown hooks handle process signals. Docker Compose has a persistent named volume and a `pg_isready` health check. `npm run db:migrate:status` reports migration state; `docker compose ps` reports container health.
