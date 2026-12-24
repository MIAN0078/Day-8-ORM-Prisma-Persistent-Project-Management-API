import {
  PrismaClient,
  ProjectRole,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from '@prisma/client';

const prisma = new PrismaClient();

const users = [
  { id: '10000000-0000-4000-8000-000000000001', name: 'Avery Chen', email: 'avery.chen@example.test' },
  { id: '10000000-0000-4000-8000-000000000002', name: 'Jordan Patel', email: 'jordan.patel@example.test' },
  { id: '10000000-0000-4000-8000-000000000003', name: 'Morgan Rivera', email: 'morgan.rivera@example.test' },
  { id: '10000000-0000-4000-8000-000000000004', name: 'Riley Thompson', email: 'riley.thompson@example.test' },
  { id: '10000000-0000-4000-8000-000000000005', name: 'Casey Okafor', email: 'casey.okafor@example.test' },
] as const;

const projects = [
  {
    id: '20000000-0000-4000-8000-000000000001',
    name: 'Customer Portal',
    description: 'Self-service portal for account and support workflows.',
    status: ProjectStatus.ACTIVE,
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    name: 'Inventory Insights',
    description: 'Operational dashboards for stock and fulfillment.',
    status: ProjectStatus.PLANNING,
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    name: 'Platform Reliability',
    description: 'Observability and resilience improvements for the API platform.',
    status: ProjectStatus.ON_HOLD,
  },
] as const;

const taskDefinitions = [
  ['Map account settings journey', 1, TaskStatus.DONE, TaskPriority.MEDIUM],
  ['Implement profile update endpoint', 2, TaskStatus.IN_PROGRESS, TaskPriority.HIGH],
  ['Add email verification flow', 3, TaskStatus.TODO, TaskPriority.URGENT],
  ['Review accessibility for support forms', 4, TaskStatus.IN_REVIEW, TaskPriority.MEDIUM],
  ['Write portal onboarding guide', 5, TaskStatus.TODO, TaskPriority.LOW],
  ['Define inventory event contract', 2, TaskStatus.DONE, TaskPriority.HIGH],
  ['Build stock movement summary query', 1, TaskStatus.IN_PROGRESS, TaskPriority.URGENT],
  ['Create warehouse filter controls', 4, TaskStatus.TODO, TaskPriority.MEDIUM],
  ['Validate low-stock alert thresholds', 5, TaskStatus.IN_REVIEW, TaskPriority.HIGH],
  ['Document nightly reconciliation process', 3, TaskStatus.TODO, TaskPriority.LOW],
  ['Add request tracing to worker jobs', 3, TaskStatus.IN_PROGRESS, TaskPriority.HIGH],
  ['Set service-level dashboard objectives', 1, TaskStatus.TODO, TaskPriority.MEDIUM],
  ['Exercise database failover runbook', 4, TaskStatus.DONE, TaskPriority.URGENT],
  ['Reduce noisy health-check alerts', 2, TaskStatus.IN_REVIEW, TaskPriority.LOW],
  ['Review dependency update policy', 5, TaskStatus.TODO, TaskPriority.MEDIUM],
] as const;

async function seed(): Promise<void> {
  for (const user of users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: { name: user.name, email: user.email },
      create: user,
    });
  }

  for (const project of projects) {
    await prisma.project.upsert({
      where: { id: project.id },
      update: {
        name: project.name,
        description: project.description,
        status: project.status,
      },
      create: project,
    });
  }

  for (const project of projects) {
    for (const [userIndex, user] of users.entries()) {
      await prisma.projectMember.upsert({
        where: {
          projectId_userId: { projectId: project.id, userId: user.id },
        },
        update: {
          role: userIndex === 0 ? ProjectRole.OWNER : ProjectRole.MEMBER,
        },
        create: {
          projectId: project.id,
          userId: user.id,
          role: userIndex === 0 ? ProjectRole.OWNER : ProjectRole.MEMBER,
        },
      });
    }
  }

  for (const [index, [title, assigneeNumber, status, priority]] of taskDefinitions.entries()) {
    const project = projects[Math.floor(index / 5)];
    const assignee = users[assigneeNumber - 1];
    if (!project || !assignee) {
      throw new Error(`Seed task ${index + 1} references an unknown project or user.`);
    }
    const id = `30000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`;
    await prisma.task.upsert({
      where: { id },
      update: {
        title,
        status,
        priority,
        projectId: project.id,
        assigneeId: assignee.id,
      },
      create: {
        id,
        title,
        description: `Seeded development task: ${title.toLowerCase()}.`,
        status,
        priority,
        projectId: project.id,
        assigneeId: assignee.id,
      },
    });
  }
}

seed()
  .then(() => console.log('Development seed completed.'))
  .catch((error: unknown) => {
    console.error('Development seed failed.', error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
