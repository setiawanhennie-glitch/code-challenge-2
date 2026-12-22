# Q&A Forum API — Code Challenge Milestone 2

A RESTful API for a simple Q&A forum application with JWT authentication and
ownership-based authorization. Users can register, log in, view profiles, and
perform full CRUD on discussion threads — with the rule that **users can only
update or delete their own threads**.

## Tech Stack

| Layer       | Technology                                  |
| ----------- | ------------------------------------------- |
| Runtime     | Node.js                                     |
| Framework   | Express.js                                  |
| Database    | PostgreSQL (`pg`)                           |
| Auth        | JWT (`jsonwebtoken`) + `bcryptjs` hashing   |
| Docs        | Swagger UI (`swagger-ui-express`)           |

## Features

- User registration with **bcrypt-hashed passwords** (never stored in plain text)
- JWT-based login & authentication
- View user public profiles
- Full CRUD for threads/questions
- **Ownership enforcement** — update/delete restricted to the thread creator (`403` otherwise)
- Input validation with proper HTTP status codes (`400`, `401`, `403`, `404`, `500`)
- Centralized error handling + JSON 404 for unknown routes
- Interactive API documentation (Swagger UI)
- All configuration via environment variables (`.env`)

## Getting Started

### Prerequisites

- Node.js v18+
- PostgreSQL v13+

### 1. Clone the repository

```bash
git clone https://github.com/setiawanhennie-glitch/code-challenge-2.git
cd code-challenge-2
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up the database

```bash
# Create the database
createdb qa_forum
# or: psql -U postgres -c "CREATE DATABASE qa_forum;"

# Create the tables (users + threads with foreign key)
psql -U postgres -d qa_forum -f database/schema.sql
```

### 4. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env` with your local values (see [Environment Variables](#-environment-variables)).

### 5. Run the server

```bash
npm run dev     # development (nodemon)
# or
npm start       # production
```

- API base URL: `http://localhost:3000`
- Swagger UI: `http://localhost:3000/api-docs`

## Authentication Flow

1. `POST /api/auth/register` — create an account
2. `POST /api/auth/login` — receive a JWT token
3. Send the token on protected endpoints:

```
Authorization: Bearer <your_token>
```

Example:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"johndoe@example.com","password":"secret123"}'
```

## API Endpoints

| Method | Endpoint                  | Auth          | Description                          |
| ------ | ------------------------- | ------------- | ------------------------------------ |
| POST   | `/api/auth/register`      | —             | Register a new user                  |
| POST   | `/api/auth/login`         | —             | Log in, returns JWT                  |
| GET    | `/api/users/:id`          | —             | View a user's public profile         |
| POST   | `/api/threads`            | ✅ Bearer      | Create a new thread                  |
| GET    | `/api/threads`            | —             | List all threads (all users)         |
| GET    | `/api/threads/my-threads` | ✅ Bearer      | List threads of the logged-in user   |
| GET    | `/api/threads/:id`        | —             | View a specific thread               |
| PUT    | `/api/threads/:id`        | ✅ Creator only| Update a thread                      |
| DELETE | `/api/threads/:id`        | ✅ Creator only| Delete a thread                      |

## HTTP Status Codes

| Code  | Meaning                                            |
| ----- | -------------------------------------------------- |
| 200   | Success                                            |
| 201   | Created (register, create thread)                  |
| 400   | Validation error (missing/invalid input)           |
| 401   | Missing, invalid, or expired JWT                   |
| 403   | Forbidden — acting on another user's thread        |
| 404   | Resource or route not found                        |
| 500   | Internal server error                              |

## API Documentation (Swagger UI Screenshots)

Live documentation: `http://localhost:3000/api-docs`

Detailed screenshots (request bodies, headers, params + success & error responses)
are stored in [`docs/screenshots/`](docs/screenshots/):

| Endpoint | Success | Error |
| --- | --- | --- |
| POST /api/auth/register | [201](docs/screenshots/01-register-success.png) | [400](docs/screenshots/01-register-error-400.png) |
| POST /api/auth/login | [200](docs/screenshots/02-login-success.png) | [401](docs/screenshots/02-login-error-401.png) |
| GET /api/users/:id | [200](docs/screenshots/03-user-success.png) | [404](docs/screenshots/03-user-error-404.png) |
| POST /api/threads | [201](docs/screenshots/04-create-thread-success.png) | [401](docs/screenshots/04-create-thread-error-401.png) |
| GET /api/threads | [200](docs/screenshots/05-all-threads-success.png) | — |
| GET /api/threads/my-threads | [200](docs/screenshots/06-my-threads-success.png) | [401](docs/screenshots/06-my-threads-error-401.png) |
| GET /api/threads/:id | [200](docs/screenshots/07-thread-success.png) | [404](docs/screenshots/07-thread-error-404.png) |
| PUT /api/threads/:id | [200](docs/screenshots/08-update-success.png) | [403](docs/screenshots/08-update-error-403.png) |
| DELETE /api/threads/:id | [200](docs/screenshots/09-delete-success.png) | [403](docs/screenshots/09-delete-error-403.png) |

## Project Structure

```
src/
├── controllers/     # HTTP logic: validate → call model → respond
│   ├── authController.js
│   ├── threadController.js
│   └── userController.js
├── middlewares/     # JWT guard + central error handling
│   ├── authMiddleware.js
│   └── errorHandler.js
├── models/          # All SQL / database access (pg)
│   ├── threadModel.js
│   └── userModel.js
├── routes/          # Endpoint definitions
│   ├── authRoutes.js
│   ├── threadRoutes.js
│   └── userRoutes.js
├── swagger/         # OpenAPI 3.0 specification
│   └── swagger.js
├── validators/      # Input validation rules
│   ├── authValidator.js
│   └── threadValidator.js
├── config/          # Database connection pool
│   └── db.js
└── app.js           # App entry point
```

## Environment Variables

| Variable         | Description                     | Example          |
| ---------------- | ------------------------------- | ---------------- |
| `PORT`           | Server port                     | `3000`           |
| `DB_HOST`        | PostgreSQL host                 | `localhost`      |
| `DB_PORT`        | PostgreSQL port                 | `5432`           |
| `DB_USER`        | Database user                   | `postgres`       |
| `DB_PASSWORD`    | Database password               | `****`           |
| `DB_NAME`        | Database name                   | `qa_forum`       |
| `JWT_SECRET`     | Secret for signing tokens       | `****`           |
| `JWT_EXPIRES_IN` | Token lifetime                  | `24h`            |

> ⚠️ `.env` is git-ignored. Use `.env.example` as a template.