import { NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let repository: jest.Mocked<UsersRepository>;

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<UsersRepository>;
    service = new UsersService(repository);
  });

  it('returns a user from persistent repository lookup', async () => {
    const user = { id: 'user-id', name: 'Sam', email: 'sam@example.test' };
    repository.findById.mockResolvedValue(user as never);

    await expect(service.findOne('user-id')).resolves.toEqual(user);
  });

  it('reports a missing user rather than returning an empty success value', async () => {
    repository.findById.mockResolvedValue(null as never);

    await expect(service.findOne('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('verifies existence before updating a user', async () => {
    repository.findById.mockResolvedValue(null as never);

    await expect(service.update('missing-id', { name: 'New name' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });
});
