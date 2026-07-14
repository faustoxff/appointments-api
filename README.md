# Sistema de Turnos — API REST

API REST construida con **NestJS** para la gestión de turnos médicos/profesionales. Incluye CRUD completo de clientes, profesionales y turnos, documentación Swagger, validación con `class-validator` y base de datos SQLite embebida.

---

## Requisitos

- Node.js >= 18
- npm >= 9

## Instalación y puesta en marcha

```bash
npm install
npm run start:dev
```

La API queda disponible en `http://localhost:3000`.

---

## Swagger UI

```
http://localhost:3000/api
```

Desde ahí podés explorar y probar todos los endpoints interactivamente.

---

## Endpoints

| Recurso        | Método | Path                     | Descripción                         |
|----------------|--------|--------------------------|-------------------------------------|
| Clients        | POST   | /clients                 | Crear cliente                       |
|                | GET    | /clients                 | Listar todos los clientes           |
|                | GET    | /clients/:id             | Obtener cliente por ID              |
|                | PATCH  | /clients/:id             | Actualizar cliente                  |
|                | DELETE | /clients/:id             | Eliminar cliente                    |
| Professionals  | POST   | /professionals           | Crear profesional                   |
|                | GET    | /professionals           | Listar todos los profesionales      |
|                | GET    | /professionals/:id       | Obtener profesional por ID          |
|                | PATCH  | /professionals/:id       | Actualizar profesional              |
|                | DELETE | /professionals/:id       | Eliminar profesional                |
| Appointments   | POST   | /appointments            | Crear turno                         |
|                | GET    | /appointments            | Listar todos los turnos             |
|                | GET    | /appointments/:id        | Obtener turno por ID                |
|                | PATCH  | /appointments/:id        | Actualizar turno (ej: cambiar estado)|
|                | DELETE | /appointments/:id        | Cancelar/eliminar turno             |

---

## Ejemplos con curl

### Clientes

```bash
# Crear un cliente
curl -s -X POST http://localhost:3000/clients \
  -H "Content-Type: application/json" \
  -d '{"name":"María García","email":"maria@example.com","phone":"+54 9 11 1234-5678"}' | jq

# Listar todos los clientes
curl -s http://localhost:3000/clients | jq

# Obtener cliente por ID
curl -s http://localhost:3000/clients/1 | jq

# Actualizar cliente
curl -s -X PATCH http://localhost:3000/clients/1 \
  -H "Content-Type: application/json" \
  -d '{"phone":"+54 9 11 9999-0000"}' | jq

# Eliminar cliente
curl -s -X DELETE http://localhost:3000/clients/1 -w "%{http_code}"
```

### Profesionales

```bash
# Crear un profesional
curl -s -X POST http://localhost:3000/professionals \
  -H "Content-Type: application/json" \
  -d '{"name":"Dr. Juan Pérez","specialty":"Cardiología","email":"juan.perez@clinica.com"}' | jq

# Listar todos los profesionales
curl -s http://localhost:3000/professionals | jq

# Actualizar especialidad
curl -s -X PATCH http://localhost:3000/professionals/1 \
  -H "Content-Type: application/json" \
  -d '{"specialty":"Cardiología Intervencionista"}' | jq
```

### Turnos

```bash
# Crear un turno (clientId y professionalId deben existir)
curl -s -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "clientId": 1,
    "professionalId": 1,
    "date": "2026-08-15",
    "time": "10:30",
    "notes": "Control anual"
  }' | jq

# Listar todos los turnos
curl -s http://localhost:3000/appointments | jq

# Confirmar un turno
curl -s -X PATCH http://localhost:3000/appointments/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"confirmed"}' | jq

# Cancelar un turno
curl -s -X PATCH http://localhost:3000/appointments/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"cancelled"}' | jq

# Eliminar un turno
curl -s -X DELETE http://localhost:3000/appointments/1 -w "%{http_code}"
```

---

## Estados de turno

| Valor       | Descripción   |
|-------------|---------------|
| `pending`   | Pendiente (default) |
| `confirmed` | Confirmado    |
| `cancelled` | Cancelado     |
| `completed` | Completado    |

---

## Tests

```bash
# Tests unitarios (servicios)
npm test

# Tests e2e (con SQLite en memoria)
npm run test:e2e

# Cobertura
npm run test:cov
```

### Cobertura de tests

- **Unit tests** (21 tests): `ClientsService`, `ProfessionalsService`, `AppointmentsService`
  - Casos de éxito y error para cada operación CRUD
  - Validación de unicidad de email
  - Validación de existencia de entidades relacionadas

- **E2E tests** (25 tests): clientes, profesionales y turnos contra SQLite en memoria
  - Flujo completo CRUD por recurso
  - Validación de respuestas HTTP (201, 200, 204, 400, 404, 409)

---

## Estructura del proyecto

```
src/
├── appointments/
│   ├── dto/
│   │   ├── create-appointment.dto.ts
│   │   └── update-appointment.dto.ts
│   ├── appointment.entity.ts
│   ├── appointments.controller.ts
│   ├── appointments.module.ts
│   └── appointments.service.ts
├── clients/
│   ├── dto/
│   │   ├── create-client.dto.ts
│   │   └── update-client.dto.ts
│   ├── client.entity.ts
│   ├── clients.controller.ts
│   ├── clients.module.ts
│   └── clients.service.ts
├── professionals/
│   ├── dto/
│   │   ├── create-professional.dto.ts
│   │   └── update-professional.dto.ts
│   ├── professional.entity.ts
│   ├── professionals.controller.ts
│   ├── professionals.module.ts
│   └── professionals.service.ts
├── app.module.ts
└── main.ts
test/
├── app.e2e-spec.ts         # E2E profesionales
├── appointments.e2e-spec.ts
└── clients.e2e-spec.ts
```

---

## Base de datos

Se usa **SQLite** (`better-sqlite3`) sin ninguna dependencia externa. El archivo `turnos.sqlite` se crea automáticamente en la raíz del proyecto al iniciar la app. Los tests e2e usan una base de datos en memoria (`:memory:`) completamente aislada.
