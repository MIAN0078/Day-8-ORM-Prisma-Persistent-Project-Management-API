# Database schema

PostgreSQL 16 is the system of record. Prisma schema source is `prisma/schema.prisma`; the initial deployable migration is in `prisma/migrations/20261224000000_init/`.

## Models and relationships

- **User**: UUID primary key, name, unique email, timestamp. Has many project memberships and optionally assigned tasks.
- **Project**: UUID primary key, name, description, lifecycle status, created/updated timestamps. Has many memberships and tasks.
- **ProjectMember**: join entity between users and projects, with role and creation timestamp. `(projectId, userId)` is unique.
- **Task**: UUID primary key, title, description, status, priority, required project, nullable assignee, created/updated timestamps.

This is a many-to-many user/project relationship through `ProjectMember`, preserving role and join-time metadata. Project-to-task is one-to-many; a user-to-assigned-task association is one-to-many.

## Constraints, indexes, and delete policy

- Unique `User.email` and unique `(ProjectMember.projectId, ProjectMember.userId)`.
- Query indexes support project/status and assignee/status task filters, project status/date ordering, user name, and reverse membership lookup.
- Deleting a project cascades its memberships but is restricted while tasks reference it. The API also checks the task count in a transaction and returns `409`.
- Deleting a user cascades memberships and sets `Task.assigneeId` to `NULL`, preserving task work.
- Foreign keys reject references to missing projects/users. The API translates Prisma FK errors to a generic `400`.

## Query loading

List endpoints use `include`/`select` to fetch needed related records in batched relation queries rather than loading each relation in a loop. Projects expose membership/user details and counts; task lists select small project/assignee summaries. See [N+1 demo](N_PLUS_ONE_DEMO.md).
