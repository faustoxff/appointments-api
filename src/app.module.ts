import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from './appointments/appointment.entity';
import { AppointmentsModule } from './appointments/appointments.module';
import { Client } from './clients/client.entity';
import { ClientsModule } from './clients/clients.module';
import { Professional } from './professionals/professional.entity';
import { ProfessionalsModule } from './professionals/professionals.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'turnos.sqlite',
      entities: [Client, Professional, Appointment],
      synchronize: true,
    }),
    ClientsModule,
    ProfessionalsModule,
    AppointmentsModule,
  ],
})
export class AppModule {}
