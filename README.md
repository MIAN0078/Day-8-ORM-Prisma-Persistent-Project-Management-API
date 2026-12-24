# Persistent Project Management API

A production-style training API built with NestJS, strict TypeScript, PostgreSQL 16, Prisma, and Jest. All user, project, membership, and task data is persisted in PostgreSQL.

## Requirements

- Node.js 20+ and npm
- Docker Desktop with Docker Compose
- Windows Command Prompt (commands below use CMD syntax)

## Install and run

From the project directory:

```cmd
copy .env.example .env
notepad .env
```

Replace the placeholder values in `.env`. `DATABASE_URL` must use the same user, password, and database as the `POSTGRES_*` entries. Then:

```cmd
npm install
docker compose up -d
npm run db:generate
npm run db:migrate:dev
npm run db:seed
npm run start:dev
```

The API listens on `http://localhost:3000/api/v1`. Docker publishes PostgreSQL only on localhost, on port `55434` by default (configurable with `POSTGRES_PORT`). To stop the database without removing its data, run `docker compose down`; to start it again, run `docker compose up -d`.

## Endpoints

- Users: `GET/POST /users`, `GET/PATCH/DELETE /users/:id`
- Projects: `GET/POST /projects`, `GET/PATCH/DELETE /projects/:id`
- Members: `GET/POST /projects/:id/members`, `DELETE /projects/:id/members/:userId`
- Tasks: `GET/POST /tasks`, `GET/PATCH/DELETE /tasks/:id`

All paths are prefixed with `/api/v1`. See [API documentation](docs/API_DOCUMENTATION.md) for request schemas, filters, and response behavior.

## Checks

```cmd
npm run lint
npm run typecheck
npm run build
npm test
npm run test:e2e
npm run db:migrate:status
```

Unit tests do not require a database. E2E tests require the configured PostgreSQL database and an applied migration. More database commands are in [Prisma migrations](docs/PRISMA_MIGRATIONS.md).

## Design and safety

- Feature modules separate controllers, services, DTOs, and Prisma repositories.
- DTO validation rejects unknown fields, malformed UUIDs, invalid enums, and invalid pagination.
- Prisma known errors are mapped to safe HTTP errors without returning SQL, connection strings, or database messages.
- Project creation and optional owner membership are atomic. Projects with tasks cannot be deleted; deleting a user cascades memberships and unassigns their tasks rather than deleting those tasks.
- Seed data uses stable IDs and `upsert`, so rerunning the seed does not duplicate records.
- Never commit `.env` or use development credentials outside an isolated local database.

See [database schema](docs/DATABASE_SCHEMA.md), [class exercises](docs/CLASS_EXERCISES.md), and [homework](docs/HOMEWORK.md).
