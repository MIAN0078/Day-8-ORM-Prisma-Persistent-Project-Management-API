# Day 8 project audit

**Audit date:** 2026-12-24  
**Project:** Persistent Project Management API

## Scope delivered

- Modular NestJS REST API with controllers, services, repositories, validated DTOs, global validation, environment validation, and safe Prisma error mapping.
- PostgreSQL 16 Compose service, Prisma Client lifecycle, relational schema, migration SQL, and repeatable upsert-based seed.
- User, project, project-member, and task CRUD; member add/remove/list; task project/status/assignee filters; bounded pagination.
- Transactional project creation with optional owner membership, transactional project deletion guard, FK/unique constraints, and documented N+1 avoidance.
- Unit tests, database-backed end-to-end tests, requested API/database/migration/class/homework documentation, and Windows CMD instructions.

## Verification results

| Check | Result |
|---|---|
| Docker Compose PostgreSQL 16 | Passed; container healthy on localhost port `55434` |
| Prisma migration | Passed; one migration applied and `migrate status` reports schema up to date |
| Repeatable seed | Passed twice; remains at 5 users, 3 projects, 15 project memberships, and 15 tasks |
| Live API HTTP smoke | Passed; API started and returned 5 users, 1 active project, and 6 TODO tasks |
| ESLint | Passed |
| TypeScript strict typecheck | Passed |
| NestJS production build | Passed |
| Jest service unit tests | Passed: 3 suites, 7 tests |
| PostgreSQL API integration tests | Passed: 1 suite, 3 tests, including CRUD/relationships, persistence, safe deletion, and transaction rollback |

The end-to-end suite exercises all requested resource CRUD routes and project-member routes against the running PostgreSQL database. The live smoke process was stopped after verification; the Compose database remains available.

## Known limitations and follow-up

- Authentication and authorization are not implemented. This is a training API and must not be exposed to untrusted clients until access control is added.
- `npm install` reported 23 dependency advisories overall (19 moderate, 4 high). `npm audit --omit=dev` also reported four high advisories in the Prisma CLI/config dependency chain (`deepmerge-ts` and `effect`); its proposed automatic remediation requires a major Prisma upgrade. No forced major upgrade was applied because it would require a separately tested Prisma migration. Reassess and upgrade that toolchain before production deployment.
- List responses are bounded by `page`/`limit` but do not include total-count metadata.

## Run locally (Windows CMD)

```cmd
copy .env.example .env
notepad .env
npm install
docker compose up -d
npm run db:generate
npm run db:migrate:dev
npm run db:seed
npm run start:dev
```

Set the database connection values in `.env`; do not commit `.env`. PostgreSQL defaults to localhost port `55434`, configurable with `POSTGRES_PORT`. Full request and migration details are in [README.md](README.md), [API documentation](docs/API_DOCUMENTATION.md), and [Prisma migrations](docs/PRISMA_MIGRATIONS.md).
