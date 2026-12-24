# Day 8 class exercises

1. Run PostgreSQL in Compose, inspect container health, and connect with Prisma.
2. Read the migration SQL and map each foreign key, unique constraint, and index back to the Prisma model.
3. Use the user repository/service/controller path to trace a persistent CRUD request.
4. Create a project with an owner and observe the transaction create both records consistently.
5. Add and remove a project member; attempt a duplicate membership and inspect the safe `409`.
6. Create tasks and use project, status, and assignee filters together.
7. Attempt to delete a project with tasks, observe the conflict, delete the tasks, then retry.
8. Compare the N+1 loop to the relation include query; measure query counts with local database logging.
9. Create a development migration, inspect it, and verify `migrate status` before applying.
10. Run unit tests separately from the PostgreSQL-backed end-to-end suite.

Optional extension: add a task due date, write a migration, validate it, and cover it in DTO, repository, API, and tests.
