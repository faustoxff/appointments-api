import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientsService } from '../clients/clients.service';
import { ProfessionalsService } from '../professionals/professionals.service';
import { Appointment } from './appointment.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly repo: Repository<Appointment>,
    private readonly clientsService: ClientsService,
    private readonly professionalsService: ProfessionalsService,
  ) {}

  async create(dto: CreateAppointmentDto): Promise<Appointment> {
    await this.clientsService.findOne(dto.clientId);
    await this.professionalsService.findOne(dto.professionalId);
    const appointment = this.repo.create(dto);
    return this.repo.save(appointment);
  }

  findAll(): Promise<Appointment[]> {
    return this.repo.find();
  }

  async findOne(id: number): Promise<Appointment> {
    const appointment = await this.repo.findOne({ where: { id } });
    if (!appointment) {
      throw new NotFoundException(`Appointment with id ${id} not found`);
    }
    return appointment;
  }

  async update(id: number, dto: UpdateAppointmentDto): Promise<Appointment> {
    const appointment = await this.findOne(id);
    if (dto.clientId) await this.clientsService.findOne(dto.clientId);
    if (dto.professionalId) await this.professionalsService.findOne(dto.professionalId);
    Object.assign(appointment, dto);
    return this.repo.save(appointment);
  }

  async remove(id: number): Promise<void> {
    const appointment = await this.findOne(id);
    await this.repo.remove(appointment);
  }
}
