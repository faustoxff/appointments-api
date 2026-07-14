import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProfessionalDto } from './dto/create-professional.dto';
import { UpdateProfessionalDto } from './dto/update-professional.dto';
import { Professional } from './professional.entity';

@Injectable()
export class ProfessionalsService {
  constructor(
    @InjectRepository(Professional)
    private readonly repo: Repository<Professional>,
  ) {}

  async create(dto: CreateProfessionalDto): Promise<Professional> {
    const existing = await this.repo.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException(`A professional with email "${dto.email}" already exists`);
    }
    const professional = this.repo.create(dto);
    return this.repo.save(professional);
  }

  findAll(): Promise<Professional[]> {
    return this.repo.find();
  }

  async findOne(id: number): Promise<Professional> {
    const professional = await this.repo.findOne({ where: { id } });
    if (!professional) {
      throw new NotFoundException(`Professional with id ${id} not found`);
    }
    return professional;
  }

  async update(id: number, dto: UpdateProfessionalDto): Promise<Professional> {
    const professional = await this.findOne(id);
    if (dto.email && dto.email !== professional.email) {
      const existing = await this.repo.findOne({ where: { email: dto.email } });
      if (existing) {
        throw new ConflictException(`A professional with email "${dto.email}" already exists`);
      }
    }
    Object.assign(professional, dto);
    return this.repo.save(professional);
  }

  async remove(id: number): Promise<void> {
    const professional = await this.findOne(id);
    await this.repo.remove(professional);
  }
}
