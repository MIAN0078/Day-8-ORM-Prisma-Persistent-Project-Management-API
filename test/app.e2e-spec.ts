import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaExceptionFilter } from '../src/common/filters/prisma-exception.filter';
import { PrismaService } from '../src/database/prisma.service';

describe('Persistent API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new PrismaExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('persists user, project membership, and task CRUD and protects project relations', async () => {
    const suffix = randomUUID();
    const api = request(app.getHttpServer());
    const firstUserResponse = await api
      .post('/api/v1/users')
      .send({ name: 'Integration Owner', email: `owner-${suffix}@example.test` })
      .expect(201);
    const ownerId = firstUserResponse.body.id as string;
    const memberResponse = await api
      .post('/api/v1/users')
      .send({ name: 'Integration Member', email: `member-${suffix}@example.test` })
      .expect(201);
    const memberId = memberResponse.body.id as string;

    await api.get('/api/v1/users').expect(200);
    await api.get(`/api/v1/users/${ownerId}`).expect(200);
    await api
      .patch(`/api/v1/users/${ownerId}`)
      .send({ name: 'Updated Integration Owner' })
      .expect(200);

    const projectResponse = await api
      .post('/api/v1/projects')
      .send({
        name: 'Integration Project',
        description: 'Created by the API integration test.',
        ownerId,
      })
      .expect(201);
    const projectId = projectResponse.body.id as string;
    await api.get('/api/v1/projects').expect(200);
    await api.get(`/api/v1/projects/${projectId}`).expect(200);
    await api
      .patch(`/api/v1/projects/${projectId}`)
      .send({ status: 'ACTIVE' })
      .expect(200);
    await api
      .post(`/api/v1/projects/${projectId}/members`)
      .send({ userId: memberId, role: 'MEMBER' })
      .expect(201);
    await api.get(`/api/v1/projects/${projectId}/members`).expect(200);

    const taskResponse = await api
      .post('/api/v1/tasks')
      .send({
        title: 'Verify relational persistence',
        projectId,
        assigneeId: memberId,
        priority: 'HIGH',
      })
      .expect(201);
    const taskId = taskResponse.body.id as string;
    await api.get('/api/v1/tasks').expect(200);
    await api
      .get(`/api/v1/tasks?projectId=${projectId}&status=TODO&assigneeId=${memberId}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.map((task: { id: string }) => task.id)).toContain(taskId);
      });
    await api.get(`/api/v1/tasks/${taskId}`).expect(200);
    await api
      .patch(`/api/v1/tasks/${taskId}`)
      .send({ status: 'IN_PROGRESS', assigneeId: null })
      .expect(200);
    await api.delete(`/api/v1/projects/${projectId}`).expect(409);

    await api.delete(`/api/v1/projects/${projectId}/members/${memberId}`).expect(200);
    await api.delete(`/api/v1/tasks/${taskId}`).expect(200);
    await api.delete(`/api/v1/projects/${projectId}`).expect(200);
    await api.delete(`/api/v1/users/${memberId}`).expect(200);
    await api.delete(`/api/v1/users/${ownerId}`).expect(200);
  });

  it('persists records across separate Prisma client requests', async () => {
    const prisma = app.get(PrismaService);
    const email = `durable-${randomUUID()}@example.test`;
    const created = await prisma.user.create({
      data: { name: 'Durable record', email },
    });
    await request(app.getHttpServer())
      .get(`/api/v1/users/${created.id}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.email).toBe(email);
      });
    await prisma.user.delete({ where: { id: created.id } });
  });

  it('rolls back project creation when the optional owner relationship is invalid', async () => {
    const prisma = app.get(PrismaService);
    const countBefore = await prisma.project.count();

    await request(app.getHttpServer())
      .post('/api/v1/projects')
      .send({
        name: 'Must roll back',
        ownerId: randomUUID(),
      })
      .expect(404);

    expect(await prisma.project.count()).toBe(countBefore);
  });
});
