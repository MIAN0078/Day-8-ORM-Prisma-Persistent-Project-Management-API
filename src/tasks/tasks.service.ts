import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { TasksQueryDto } from './dto/tasks-query.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksRepository } from './tasks.repository';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  findAll(query: TasksQueryDto) {
    return this.tasksRepository.findAll(query);
  }

  async findOne(id: string) {
    const task = await this.tasksRepository.findById(id);
    if (!task) {
      throw new NotFoundException(`Task ${id} was not found.`);
    }
    return task;
  }

  create(data: CreateTaskDto) {
    return this.tasksRepository.create(data);
  }

  async update(id: string, data: UpdateTaskDto) {
    await this.findOne(id);
    return this.tasksRepository.update(id, data);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.tasksRepository.delete(id);
  }
}
