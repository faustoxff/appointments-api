import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { Appointment } from '../src/appointments/appointment.entity';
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

describe('ProfessionalsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /professionals', () => {
    it('creates a professional and returns 201', async () => {
      const response = await request(app.getHttpServer())
        .post('/professionals')
        .send({ name: 'Dr. Ramírez', specialty: 'Neurología', email: 'ramirez@test.com' })
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        name: 'Dr. Ramírez',
        specialty: 'Neurología',
        email: 'ramirez@test.com',
      });
    });

    it('returns 409 when email is duplicated', async () => {
      await request(app.getHttpServer())
        .post('/professionals')
        .send({ name: 'Otro', specialty: 'General', email: 'ramirez@test.com' })
        .expect(409);
    });

    it('returns 400 when specialty is missing', async () => {
      await request(app.getHttpServer())
        .post('/professionals')
        .send({ name: 'Dr. Sin Especialidad', email: 'sinspec@test.com' })
        .expect(400);
    });
  });

  describe('GET /professionals', () => {
    it('returns an array', async () => {
      const response = await request(app.getHttpServer()).get('/professionals').expect(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /professionals/:id', () => {
    it('returns 404 for non-existent professional', async () => {
      await request(app.getHttpServer()).get('/professionals/99999').expect(404);
    });
  });

  describe('PATCH /professionals/:id', () => {
    it('updates specialty', async () => {
      const created = await request(app.getHttpServer())
        .post('/professionals')
        .send({ name: 'Dr. López', specialty: 'Pediatría', email: 'lopez@test.com' });

      const response = await request(app.getHttpServer())
        .patch(`/professionals/${created.body.id}`)
        .send({ specialty: 'Dermatología' })
        .expect(200);

      expect(response.body.specialty).toBe('Dermatología');
    });
  });

  describe('DELETE /professionals/:id', () => {
    it('deletes the professional and returns 204', async () => {
      const created = await request(app.getHttpServer())
        .post('/professionals')
        .send({ name: 'Dr. Borrar', specialty: 'General', email: 'borrar@test.com' });

      await request(app.getHttpServer())
        .delete(`/professionals/${created.body.id}`)
        .expect(204);

      await request(app.getHttpServer())
        .get(`/professionals/${created.body.id}`)
        .expect(404);
    });
  });
});
