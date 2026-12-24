import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { TasksQueryDto } from './dto/tasks-query.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: TasksQueryDto) {
    return this.prisma.task.findMany({
      where: {
        projectId: query.projectId,
        status: query.status,
        assigneeId: query.assigneeId,
      },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        project: { select: { id: true, name: true, status: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
    });
  }

  findById(id: string) {
    return this.prisma.task.findUnique({
      where: { id },
      include: {
        project: { include: { members: { include: { user: true } } } },
        assignee: true,
      },
    });
  }

  create(data: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        project: { connect: { id: data.projectId } },
        assignee: data.assigneeId
          ? { connect: { id: data.assigneeId } }
          : undefined,
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
    });
  }

  update(id: string, data: UpdateTaskDto) {
    const updateData = {
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      project: data.projectId
        ? { connect: { id: data.projectId } }
        : undefined,
      assignee:
        data.assigneeId === null
          ? { disconnect: true }
          : data.assigneeId
            ? { connect: { id: data.assigneeId } }
            : undefined,
    } satisfies Prisma.TaskUpdateInput;

    return this.prisma.task.update({
      where: { id },
      data: updateData,
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
    });
  }

  delete(id: string) {
    return this.prisma.task.delete({ where: { id } });
  }
}
