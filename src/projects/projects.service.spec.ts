import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProjectsRepository } from './projects.repository';
import { ProjectsService } from './projects.service';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let repository: jest.Mocked<ProjectsRepository>;

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      deleteSafely: jest.fn(),
      addMember: jest.fn(),
      findMembers: jest.fn(),
      removeMember: jest.fn(),
    } as unknown as jest.Mocked<ProjectsRepository>;
    service = new ProjectsService(repository);
  });

  it('rejects project deletion while related tasks remain', async () => {
    repository.findById.mockResolvedValue({ id: 'project-id' } as never);
    repository.deleteSafely.mockResolvedValue(false);

    await expect(service.remove('project-id')).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('reports a missing project member on removal', async () => {
    repository.findById.mockResolvedValue({ id: 'project-id' } as never);
    repository.removeMember.mockResolvedValue(0);

    await expect(
      service.removeMember('project-id', 'user-id'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
