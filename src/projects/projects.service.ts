import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AddProjectMemberDto } from './dto/add-project-member.dto';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectsQueryDto } from './dto/projects-query.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsRepository } from './projects.repository';

@Injectable()
export class ProjectsService {
  constructor(private readonly projectsRepository: ProjectsRepository) {}

  findAll(query: ProjectsQueryDto) {
    return this.projectsRepository.findAll(query);
  }

  async findOne(id: string) {
    const project = await this.projectsRepository.findById(id);
    if (!project) {
      throw new NotFoundException(`Project ${id} was not found.`);
    }
    return project;
  }

  create(data: CreateProjectDto) {
    return this.projectsRepository.create(data);
  }

  async update(id: string, data: UpdateProjectDto) {
    await this.findOne(id);
    return this.projectsRepository.update(id, data);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    const deleted = await this.projectsRepository.deleteSafely(id);
    if (!deleted) {
      throw new ConflictException(
        'Projects with tasks cannot be deleted. Delete or move the tasks first.',
      );
    }
  }

  async addMember(projectId: string, data: AddProjectMemberDto) {
    await this.findOne(projectId);
    return this.projectsRepository.addMember(projectId, data);
  }

  async findMembers(projectId: string) {
    await this.findOne(projectId);
    return this.projectsRepository.findMembers(projectId);
  }

  async removeMember(projectId: string, userId: string): Promise<void> {
    await this.findOne(projectId);
    const removed = await this.projectsRepository.removeMember(projectId, userId);
    if (removed === 0) {
      throw new NotFoundException('The user is not a member of this project.');
    }
  }
}
