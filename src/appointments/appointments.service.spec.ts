import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { ClientsService } from '../clients/clients.service';
import { ProfessionalsService } from '../professionals/professionals.service';
import { Appointment, AppointmentStatus } from './appointment.entity';
import { AppointmentsService } from './appointments.service';

const mockRepo = () => ({
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  remove: jest.fn(),
});

type MockRepo<T> = Partial<Record<keyof Repository<T>, jest.Mock>>;

const mockClientsService = () => ({
  findOne: jest.fn(),
});

const mockProfessionalsService = () => ({
  findOne: jest.fn(),
});

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  let repo: MockRepo<Appointment>;
  let clientsService: ReturnType<typeof mockClientsService>;
  let professionalsService: ReturnType<typeof mockProfessionalsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        { provide: getRepositoryToken(Appointment), useFactory: mockRepo },
        { provide: ClientsService, useFactory: mockClientsService },
        { provide: ProfessionalsService, useFactory: mockProfessionalsService },
      ],
    }).compile();

    service = module.get(AppointmentsService);
    repo = module.get(getRepositoryToken(Appointment));
    clientsService = module.get(ClientsService);
    professionalsService = module.get(ProfessionalsService);
  });

  describe('create', () => {
    it('creates an appointment after validating client and professional', async () => {
      const dto = { clientId: 1, professionalId: 1, date: '2026-08-15', time: '10:00' };
      clientsService.findOne.mockResolvedValue({ id: 1 });
      professionalsService.findOne.mockResolvedValue({ id: 1 });
      repo.create!.mockReturnValue(dto);
      repo.save!.mockResolvedValue({ id: 1, status: AppointmentStatus.PENDING, ...dto });

      const result = await service.create(dto);

      expect(clientsService.findOne).toHaveBeenCalledWith(1);
      expect(professionalsService.findOne).toHaveBeenCalledWith(1);
      expect(result.id).toBe(1);
    });

    it('throws NotFoundException when client does not exist', async () => {
      clientsService.findOne.mockRejectedValue(new NotFoundException());

      await expect(
        service.create({ clientId: 999, professionalId: 1, date: '2026-08-15', time: '10:00' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('returns all appointments', async () => {
      const appointments = [{ id: 1 }, { id: 2 }];
      repo.find!.mockResolvedValue(appointments);

      const result = await service.findAll();

      expect(result).toEqual(appointments);
    });
  });

  describe('findOne', () => {
    it('returns the appointment when found', async () => {
      repo.findOne!.mockResolvedValue({ id: 1 });

      const result = await service.findOne(1);

      expect(result).toEqual({ id: 1 });
    });

    it('throws NotFoundException when appointment does not exist', async () => {
      repo.findOne!.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates the appointment status', async () => {
      const existing = { id: 1, status: AppointmentStatus.PENDING };
      repo.findOne!.mockResolvedValue(existing);
      repo.save!.mockResolvedValue({ ...existing, status: AppointmentStatus.CONFIRMED });

      const result = await service.update(1, { status: AppointmentStatus.CONFIRMED });

      expect(result.status).toBe(AppointmentStatus.CONFIRMED);
    });
  });

  describe('remove', () => {
    it('removes the appointment', async () => {
      repo.findOne!.mockResolvedValue({ id: 1 });
      repo.remove!.mockResolvedValue(undefined);

      await expect(service.remove(1)).resolves.toBeUndefined();
    });
  });
});
