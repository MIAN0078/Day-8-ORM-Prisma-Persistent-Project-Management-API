# Homework: complete project relationships

The delivered implementation provides persistent CRUD for users, projects, project members, and tasks; project membership roles; task filters; safe foreign-key behavior; and a repeatable relational seed.

To extend the project:

1. Add role-aware membership authorization (the current training API validates relationships but intentionally does not implement authentication).
2. Add project and task pagination metadata (`total`, `page`, `limit`) without unbounded queries.
3. Add a task due date with a migration using the expand/backfill/contract approach.
4. Add integration tests for duplicate email/member constraints and deleting a user with assigned tasks.
5. Add structured request logging and metrics without logging authorization headers, secrets, or database URLs.
6. Add OpenAPI generation and a health/readiness endpoint that checks database connectivity.

## Acceptance criteria

- Changes persist after API restart and are represented by a reviewed Prisma migration.
- Seed reruns do not duplicate seeded entities.
- Foreign-key and deletion behavior has tests.
- Validation rejects invalid values and API errors do not expose internal database details.
- `npm run lint`, `npm run typecheck`, `npm run build`, `npm test`, and `npm run test:e2e` pass.
