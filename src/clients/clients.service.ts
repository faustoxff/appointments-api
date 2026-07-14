import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { Client } from './client.entity';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly repo: Repository<Client>,
  ) {}

  async create(dto: CreateClientDto): Promise<Client> {
    const existing = await this.repo.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException(`A client with email "${dto.email}" already exists`);
    }
    const client = this.repo.create(dto);
    return this.repo.save(client);
  }

  findAll(): Promise<Client[]> {
    return this.repo.find();
  }

  async findOne(id: number): Promise<Client> {
    const client = await this.repo.findOne({ where: { id } });
    if (!client) {
      throw new NotFoundException(`Client with id ${id} not found`);
    }
    return client;
  }

  async update(id: number, dto: UpdateClientDto): Promise<Client> {
    const client = await this.findOne(id);
    if (dto.email && dto.email !== client.email) {
      const existing = await this.repo.findOne({ where: { email: dto.email } });
      if (existing) {
        throw new ConflictException(`A client with email "${dto.email}" already exists`);
      }
    }
    Object.assign(client, dto);
    return this.repo.save(client);
  }

  async remove(id: number): Promise<void> {
    const client = await this.findOne(id);
    await this.repo.remove(client);
  }
}
