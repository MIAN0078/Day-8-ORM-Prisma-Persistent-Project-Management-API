# API documentation

Base URL: `http://localhost:3000/api/v1`. JSON is used for request and response bodies. IDs are UUIDs. Invalid input returns `400`; missing records return `404`; duplicate email or membership and unsafe project deletion return `409`. Database error responses do not disclose SQL or credentials.

## Users

| Method | Path | Purpose |
|---|---|---|
| GET | `/users?page=1&limit=20` | List users with membership and assigned-task counts |
| POST | `/users` | Create a user |
| GET | `/users/:id` | Read user, memberships, and assigned-task count |
| PATCH | `/users/:id` | Update supplied name and/or email |
| DELETE | `/users/:id` | Delete user; memberships cascade and assigned tasks become unassigned |

Create body: `{"name":"Avery Chen","email":"avery@example.test"}`. Name is 1–120 characters; email must be valid and unique.

## Projects

| Method | Path | Purpose |
|---|---|---|
| GET | `/projects?page=1&limit=20&status=ACTIVE` | List projects with member records and task/member counts |
| POST | `/projects` | Create a project; optional `ownerId` adds the owner atomically |
| GET | `/projects/:id` | Read project, members, tasks, and counts |
| PATCH | `/projects/:id` | Update name, description, or status |
| DELETE | `/projects/:id` | Delete project only if it has no tasks |

Create body: `{"name":"Customer Portal","description":"Account self-service","status":"PLANNING","ownerId":"<user-uuid>"}`. `description`, `status`, and `ownerId` are optional. Status values: `PLANNING`, `ACTIVE`, `ON_HOLD`, `COMPLETED`, `ARCHIVED`.

## Project members

| Method | Path | Purpose |
|---|---|---|
| GET | `/projects/:id/members` | List memberships with user records |
| POST | `/projects/:id/members` | Add a user to a project |
| DELETE | `/projects/:id/members/:userId` | Remove membership |

Add body: `{"userId":"<user-uuid>","role":"MEMBER"}`. Role values: `OWNER`, `ADMIN`, `MEMBER`. `(projectId, userId)` is unique; adding a duplicate returns `409`.

## Tasks

| Method | Path | Purpose |
|---|---|---|
| GET | `/tasks?page=1&limit=20` | List tasks with compact project and assignee details |
| POST | `/tasks` | Create a task |
| GET | `/tasks/:id` | Read task with project members and assignee |
| PATCH | `/tasks/:id` | Update task fields; `assigneeId: null` clears assignment |
| DELETE | `/tasks/:id` | Delete task |

Filters may be combined: `projectId=<uuid>`, `status=TODO|IN_PROGRESS|IN_REVIEW|DONE`, and `assigneeId=<uuid>`. Create body example:

```json
{
  "title": "Implement profile update",
  "description": "Persist account profile changes.",
  "projectId": "<project-uuid>",
  "assigneeId": "<user-uuid>",
  "status": "TODO",
  "priority": "HIGH"
}
```

Task priority values: `LOW`, `MEDIUM`, `HIGH`, `URGENT`. Status defaults to `TODO`, priority to `MEDIUM`, and description to an empty string.

Pagination is 1-based, with defaults `page=1`, `limit=20`, and a maximum limit of 100. Query and body DTOs are validated with unknown properties rejected.
