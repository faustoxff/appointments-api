import { ConflictException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { Client } from './client.entity';
import { ClientsService } from './clients.service';

const mockRepo = () => ({
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  remove: jest.fn(),
});

type MockRepo<T> = Partial<Record<keyof Repository<T>, jest.Mock>>;

describe('ClientsService', () => {
  let service: ClientsService;
  let repo: MockRepo<Client>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientsService,
        { provide: getRepositoryToken(Client), useFactory: mockRepo },
      ],
    }).compile();

    service = module.get(ClientsService);
    repo = module.get(getRepositoryToken(Client));
  });

  describe('create', () => {
    it('creates and returns a client when email is unique', async () => {
      const dto = { name: 'Ana', email: 'ana@test.com', phone: '123' };
      repo.findOne!.mockResolvedValue(null);
      repo.create!.mockReturnValue(dto);
      repo.save!.mockResolvedValue({ id: 1, ...dto });

      const result = await service.create(dto);

      expect(repo.findOne).toHaveBeenCalledWith({ where: { email: dto.email } });
      expect(result).toEqual({ id: 1, ...dto });
    });

    it('throws ConflictException when email already exists', async () => {
      repo.findOne!.mockResolvedValue({ id: 1, email: 'ana@test.com' });

      await expect(service.create({ name: 'Ana', email: 'ana@test.com' })).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findAll', () => {
    it('returns all clients', async () => {
      const clients = [{ id: 1, name: 'Ana' }, { id: 2, name: 'Luis' }];
      repo.find!.mockResolvedValue(clients);

      const result = await service.findAll();

      expect(result).toEqual(clients);
    });
  });

  describe('findOne', () => {
    it('returns the client when found', async () => {
      const client = { id: 1, name: 'Ana' };
      repo.findOne!.mockResolvedValue(client);

      const result = await service.findOne(1);

      expect(result).toEqual(client);
    });

    it('throws NotFoundException when client does not exist', async () => {
      repo.findOne!.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates and returns the client', async () => {
      const existing = { id: 1, name: 'Ana', email: 'ana@test.com' };
      repo.findOne!.mockResolvedValue(existing);
      repo.save!.mockResolvedValue({ ...existing, name: 'Ana Updated' });

      const result = await service.update(1, { name: 'Ana Updated' });

      expect(result.name).toBe('Ana Updated');
    });

    it('throws ConflictException when updating to an existing email', async () => {
      const existing = { id: 1, name: 'Ana', email: 'ana@test.com' };
      const other = { id: 2, name: 'Luis', email: 'luis@test.com' };
      repo.findOne!
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce(other);

      await expect(service.update(1, { email: 'luis@test.com' })).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('remove', () => {
    it('removes the client', async () => {
      const client = { id: 1, name: 'Ana' };
      repo.findOne!.mockResolvedValue(client);
      repo.remove!.mockResolvedValue(undefined);

      await expect(service.remove(1)).resolves.toBeUndefined();
      expect(repo.remove).toHaveBeenCalledWith(client);
    });

    it('throws NotFoundException when client does not exist', async () => {
      repo.findOne!.mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
