# N+1 query demo

An N+1 pattern first loads N projects and then performs one additional membership/user query for every project:

```ts
const projects = await prisma.project.findMany();
for (const project of projects) {
  const members = await prisma.projectMember.findMany({
    where: { projectId: project.id },
    include: { user: true },
  });
  // Build a response from this project's members.
}
```

For N projects this issues 1 + N round trips, with latency increasing as the project list grows. The live project repository instead eagerly loads the needed relation and counts in a single Prisma operation:

```ts
prisma.project.findMany({
  include: {
    members: { include: { user: true } },
    _count: { select: { tasks: true, members: true } },
  },
});
```

Prisma may execute a bounded set of SQL statements for relation loading depending on provider and query shape; the key improvement is avoiding a per-parent query loop. Use Prisma query logging or PostgreSQL statement instrumentation to measure actual SQL and latency. For large production lists, paginate and select only the relation fields needed by the response.

In Prisma, relations are explicit query-time choices; “eager” loading is `include`/nested `select`. Omitting relations is analogous to loading only the base row; fetch them explicitly when needed rather than relying on implicit lazy database access.
