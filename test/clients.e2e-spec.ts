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

describe('ClientsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /clients', () => {
    it('creates a new client and returns 201', async () => {
      const response = await request(app.getHttpServer())
        .post('/clients')
        .send({ name: 'María García', email: 'maria@test.com', phone: '+54 9 11 1234-5678' })
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        name: 'María García',
        email: 'maria@test.com',
      });
    });

    it('returns 409 when email is already registered', async () => {
      await request(app.getHttpServer())
        .post('/clients')
        .send({ name: 'Duplicado', email: 'maria@test.com' });

      await request(app.getHttpServer())
        .post('/clients')
        .send({ name: 'Otro', email: 'maria@test.com' })
        .expect(409);
    });

    it('returns 400 when required fields are missing', async () => {
      await request(app.getHttpServer())
        .post('/clients')
        .send({ phone: '123' })
        .expect(400);
    });

    it('returns 400 when email is invalid', async () => {
      await request(app.getHttpServer())
        .post('/clients')
        .send({ name: 'Test', email: 'not-an-email' })
        .expect(400);
    });
  });

  describe('GET /clients', () => {
    it('returns an array of clients', async () => {
      const response = await request(app.getHttpServer()).get('/clients').expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /clients/:id', () => {
    it('returns the client when it exists', async () => {
      const created = await request(app.getHttpServer())
        .post('/clients')
        .send({ name: 'Pedro', email: 'pedro@test.com' });

      await request(app.getHttpServer())
        .get(`/clients/${created.body.id}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.email).toBe('pedro@test.com');
        });
    });

    it('returns 404 when client does not exist', async () => {
      await request(app.getHttpServer()).get('/clients/99999').expect(404);
    });
  });

  describe('PATCH /clients/:id', () => {
    it('updates the client and returns the updated entity', async () => {
      const created = await request(app.getHttpServer())
        .post('/clients')
        .send({ name: 'Laura', email: 'laura@test.com' });

      const response = await request(app.getHttpServer())
        .patch(`/clients/${created.body.id}`)
        .send({ name: 'Laura Actualizada' })
        .expect(200);

      expect(response.body.name).toBe('Laura Actualizada');
    });
  });

  describe('DELETE /clients/:id', () => {
    it('deletes the client and returns 204', async () => {
      const created = await request(app.getHttpServer())
        .post('/clients')
        .send({ name: 'Borrar', email: 'borrar@test.com' });

      await request(app.getHttpServer())
        .delete(`/clients/${created.body.id}`)
        .expect(204);

      await request(app.getHttpServer())
        .get(`/clients/${created.body.id}`)
        .expect(404);
    });
  });
});
