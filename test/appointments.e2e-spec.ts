import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { Appointment, AppointmentStatus } from '../src/appointments/appointment.entity';
import { AppointmentsModule } from '../src/appointments/appointments.module';
import { Client } from '../src/clients/client.entity';
import { ClientsModule } from '../src/clients/clients.module';
import { Professional } from '../src/professionals/professional.entity';
import { ProfessionalsModule } from '../src/professionals/professionals.module';

async function buildApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot({
        type: 'better-sqlite3',
        database: ':memory:',
        entities: [Client, Professional, Appointment],
        synchronize: true,
      }),
      ClientsModule,
      ProfessionalsModule,
      AppointmentsModule,
    ],
  }).compile();

  const app = moduleFixture.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  await app.init();
  return app;
}

describe('AppointmentsController (e2e)', () => {
  let app: INestApplication;
  let clientId: number;
  let professionalId: number;

  beforeAll(async () => {
    app = await buildApp();

    const clientRes = await request(app.getHttpServer())
      .post('/clients')
      .send({ name: 'Test Client', email: 'client@test.com' });
    clientId = clientRes.body.id;

    const profRes = await request(app.getHttpServer())
      .post('/professionals')
      .send({ name: 'Dr. Test', specialty: 'General', email: 'prof@test.com' });
    professionalId = profRes.body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /appointments', () => {
    it('creates an appointment and returns 201', async () => {
      const response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          clientId,
          professionalId,
          date: '2026-08-15',
          time: '10:30',
          notes: 'Control anual',
        })
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        clientId,
        professionalId,
        date: '2026-08-15',
        time: '10:30',
        status: AppointmentStatus.PENDING,
      });
    });

    it('returns 404 when client does not exist', async () => {
      await request(app.getHttpServer())
        .post('/appointments')
        .send({ clientId: 99999, professionalId, date: '2026-08-15', time: '10:30' })
        .expect(404);
    });

    it('returns 400 when date format is invalid', async () => {
      await request(app.getHttpServer())
        .post('/appointments')
        .send({ clientId, professionalId, date: '15/08/2026', time: '10:30' })
        .expect(400);
    });

    it('returns 400 when time format is invalid', async () => {
      await request(app.getHttpServer())
        .post('/appointments')
        .send({ clientId, professionalId, date: '2026-08-15', time: '10h30' })
        .expect(400);
    });
  });

  describe('GET /appointments', () => {
    it('returns an array of appointments', async () => {
      const response = await request(app.getHttpServer()).get('/appointments').expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe('GET /appointments/:id', () => {
    it('returns 404 when appointment does not exist', async () => {
      await request(app.getHttpServer()).get('/appointments/99999').expect(404);
    });

    it('returns the appointment when it exists', async () => {
      const created = await request(app.getHttpServer())
        .post('/appointments')
        .send({ clientId, professionalId, date: '2026-09-01', time: '09:00' });

      await request(app.getHttpServer())
        .get(`/appointments/${created.body.id}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.date).toBe('2026-09-01');
        });
    });
  });

  describe('PATCH /appointments/:id', () => {
    it('updates appointment status to confirmed', async () => {
      const created = await request(app.getHttpServer())
        .post('/appointments')
        .send({ clientId, professionalId, date: '2026-10-01', time: '14:00' });

      const response = await request(app.getHttpServer())
        .patch(`/appointments/${created.body.id}`)
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.CONFIRMED);
    });
  });

  describe('DELETE /appointments/:id', () => {
    it('deletes the appointment and returns 204', async () => {
      const created = await request(app.getHttpServer())
        .post('/appointments')
        .send({ clientId, professionalId, date: '2026-11-01', time: '08:00' });

      await request(app.getHttpServer())
        .delete(`/appointments/${created.body.id}`)
        .expect(204);

      await request(app.getHttpServer())
        .get(`/appointments/${created.body.id}`)
        .expect(404);
    });
  });
});
