import { Injectable } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { PrismaService } from '../database/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(pagination: PaginationQueryDto) {
    return this.prisma.user.findMany({
      skip: (pagination.page - 1) * pagination.limit,
      take: pagination.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { memberships: true, assignedTasks: true } },
      },
    });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        memberships: { include: { project: true } },
        _count: { select: { assignedTasks: true } },
      },
    });
  }

  create(data: CreateUserDto) {
    return this.prisma.user.create({ data });
  }

  update(id: string, data: UpdateUserDto): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
      } satisfies Prisma.UserUpdateInput,
    });
  }

  delete(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}
