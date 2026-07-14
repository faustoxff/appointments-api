import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Client } from '../clients/client.entity';
import { Professional } from '../professionals/professional.entity';

export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Client, (client) => client.appointments, { eager: true })
  client: Client;

  @Column()
  clientId: number;

  @ManyToOne(() => Professional, (professional) => professional.appointments, { eager: true })
  professional: Professional;

  @Column()
  professionalId: number;

  @Column()
  date: string;

  @Column()
  time: string;

  @Column({ type: 'text', default: AppointmentStatus.PENDING })
  status: AppointmentStatus;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
