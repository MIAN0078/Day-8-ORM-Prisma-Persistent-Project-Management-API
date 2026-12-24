import { Injectable } from '@nestjs/common';
import { Prisma, ProjectRole } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { AddProjectMemberDto } from './dto/add-project-member.dto';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectsQueryDto } from './dto/projects-query.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: ProjectsQueryDto) {
    return this.prisma.project.findMany({
      where: { status: query.status },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        members: { include: { user: true } },
        _count: { select: { tasks: true, members: true } },
      },
    });
  }

  findById(id: string) {
    return this.prisma.project.findUnique({
      where: { id },
      include: {
        members: { include: { user: true } },
        tasks: {
          include: { assignee: true },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { tasks: true, members: true } },
      },
    });
  }

  create(data: CreateProjectDto) {
    const { ownerId, ...projectData } = data;
    return this.prisma.$transaction(async (transaction) =>
      transaction.project.create({
        data: {
          ...projectData,
          members: ownerId
            ? {
                create: {
                  role: ProjectRole.OWNER,
                  user: { connect: { id: ownerId } },
                },
              }
            : undefined,
        },
        include: { members: { include: { user: true } } },
      }),
    );
  }

  update(id: string, data: UpdateProjectDto) {
    return this.prisma.project.update({
      where: { id },
      data: data satisfies Prisma.ProjectUpdateInput,
      include: { members: { include: { user: true } } },
    });
  }

  async deleteSafely(id: string): Promise<boolean> {
    return this.prisma.$transaction(async (transaction) => {
      const taskCount = await transaction.task.count({ where: { projectId: id } });
      if (taskCount > 0) {
        return false;
      }
      await transaction.project.delete({ where: { id } });
      return true;
    });
  }

  addMember(projectId: string, data: AddProjectMemberDto) {
    return this.prisma.projectMember.create({
      data: {
        project: { connect: { id: projectId } },
        user: { connect: { id: data.userId } },
        role: data.role,
      },
      include: { user: true },
    });
  }

  findMembers(projectId: string) {
    return this.prisma.projectMember.findMany({
      where: { projectId },
      include: { user: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  removeMember(projectId: string, userId: string): Promise<number> {
    return this.prisma.projectMember
      .deleteMany({ where: { projectId, userId } })
      .then((result) => result.count);
  }
}
