import { ConflictException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { Professional } from './professional.entity';
import { ProfessionalsService } from './professionals.service';

const mockRepo = () => ({
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  remove: jest.fn(),
});

type MockRepo<T> = Partial<Record<keyof Repository<T>, jest.Mock>>;

describe('ProfessionalsService', () => {
  let service: ProfessionalsService;
  let repo: MockRepo<Professional>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfessionalsService,
        { provide: getRepositoryToken(Professional), useFactory: mockRepo },
      ],
    }).compile();

    service = module.get(ProfessionalsService);
    repo = module.get(getRepositoryToken(Professional));
  });

  describe('create', () => {
    it('creates and returns a professional when email is unique', async () => {
      const dto = { name: 'Dr. Pérez', specialty: 'Cardiología', email: 'perez@test.com' };
      repo.findOne!.mockResolvedValue(null);
      repo.create!.mockReturnValue(dto);
      repo.save!.mockResolvedValue({ id: 1, ...dto });

      const result = await service.create(dto);

      expect(result).toEqual({ id: 1, ...dto });
    });

    it('throws ConflictException when email already exists', async () => {
      repo.findOne!.mockResolvedValue({ id: 1 });

      await expect(
        service.create({ name: 'Dr. Pérez', specialty: 'Cardiología', email: 'perez@test.com' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findOne', () => {
    it('returns the professional when found', async () => {
      const professional = { id: 1, name: 'Dr. Pérez' };
      repo.findOne!.mockResolvedValue(professional);

      const result = await service.findOne(1);

      expect(result).toEqual(professional);
    });

    it('throws NotFoundException when professional does not exist', async () => {
      repo.findOne!.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('removes the professional', async () => {
      const professional = { id: 1, name: 'Dr. Pérez' };
      repo.findOne!.mockResolvedValue(professional);
      repo.remove!.mockResolvedValue(undefined);

      await expect(service.remove(1)).resolves.toBeUndefined();
    });
  });
});
