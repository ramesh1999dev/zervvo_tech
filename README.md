# JWT RBAC Backend

A backend system implementing the assigned task:

1. **JWT-based authentication** — `/register` and `/login` with bcrypt password hashing.
2. **JWT middleware** — validates the token and injects user info into the request context.
3. **Database integration** — PostgreSQL with a **one-to-many** relationship between Authors and Books, full CRUD, write endpoints protected by JWT.
4. **Rate limiter** — Redis-backed, configurable (default 10 req/min), keyed by the user's ID from the JWT.
5. **File upload & processing** — image-only upload (max 5MB), resized/compressed with `sharp`, protected by JWT.

## Tech stack

| Concern         | Library                          |
| --------------- | -------------------------------- |
| HTTP framework  | Express                          |
| Auth tokens     | jsonwebtoken                     |
| Password hash   | bcryptjs                         |
| ORM / DB        | Sequelize + PostgreSQL (`pg`)    |
| Rate limiting   | ioredis (Redis)                  |
| File upload     | multer                           |
| Image processing| sharp                            |
| Validation      | express-validator                |

## Project structure

```
src/
  config/        env, database (Sequelize), redis
  models/        User, Author, Book (+ associations)
  middleware/    auth (JWT), rateLimiter (Redis), upload (multer), errorHandler
  controllers/   auth, author, book, upload
  routes/        auth, authors, books, upload, index
  app.js         Express app wiring
  server.js      DB connect + sync + listen
```

## Run with Docker (recommended)

The whole stack — app + PostgreSQL + Redis — runs with one command. No local Node/DB/Redis needed.

```bash
docker compose up -d --build
```

This starts:

- `jwt_rbac_postgres` (PostgreSQL 16) on `5432`
- `jwt_rbac_redis` (Redis 7) on `6379`
- `jwt_rbac_app` (the API) on `http://localhost:3000`

The app waits for Postgres and Redis to be healthy, auto-creates the tables on boot, and is ready immediately. Useful commands:

```bash
docker compose logs -f app     # follow app logs
docker compose ps              # container status
docker compose down            # stop
docker compose down -v         # stop + wipe DB/upload volumes
```

Env vars for the containers are set in `docker-compose.yml` (override there if needed).

## Prerequisites (manual / non-Docker run)

- Node.js 18+
- PostgreSQL running and a database created (default name `jwt_rbac`)
- Redis running (default `127.0.0.1:6379`)

## Setup (manual)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env        # then edit credentials/secret

# 3. Create the database (example)
#    psql -U postgres -c "CREATE DATABASE jwt_rbac;"

# 4. Start the server (tables auto-sync on boot)
npm run dev    # or: npm start
```

Server runs at `http://localhost:3000`. Health check: `GET /health`.

## API reference

Base path: `/api`

### Auth

| Method | Endpoint         | Auth | Body                                   |
| ------ | ---------------- | ---- | -------------------------------------- |
| POST   | `/auth/register` | No   | `username`, `email`, `password`, `role?` |
| POST   | `/auth/login`    | No   | `email`, `password`                    |
| GET    | `/auth/me`       | JWT  | —                                      |

`login` returns `{ token, user }`. Pass the token as `Authorization: Bearer <token>`.

JWT payload: `{ sub: userId, role, email, iat, exp }`.

### Authors (`/api/authors`)

| Method | Endpoint | Auth | Notes               |
| ------ | -------- | ---- | ------------------- |
| GET    | `/`      | No   | List + nested books |
| GET    | `/:id`   | No   | One author          |
| POST   | `/`      | JWT  | `name`, `bio?`      |
| PUT    | `/:id`   | JWT  | partial update      |
| DELETE | `/:id`   | JWT  | cascades books      |

### Books (`/api/books`)

| Method | Endpoint | Auth | Notes                                       |
| ------ | -------- | ---- | ------------------------------------------- |
| GET    | `/`      | No   | List + nested author                        |
| GET    | `/:id`   | No   | One book                                    |
| POST   | `/`      | JWT  | `title`, `authorId`, `description?`, `publishedYear?` |
| PUT    | `/:id`   | JWT  | partial update                              |
| DELETE | `/:id`   | JWT  | delete                                      |

### Rate-limited protected demo

| Method | Endpoint              | Auth | Notes                                    |
| ------ | --------------------- | ---- | ---------------------------------------- |
| GET    | `/protected/data`     | JWT  | Per-user limit (default 10/min via Redis)|

Response headers include `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`. Exceeding the limit returns `429`.

### File upload

| Method | Endpoint   | Auth | Body (multipart/form-data)        |
| ------ | ---------- | ---- | --------------------------------- |
| POST   | `/upload`  | JWT  | `image` = file (jpeg/png/webp/gif, < 5MB) |

The image is resized (max width 1024px) and re-encoded to WebP at quality 80, then stored in `uploads/`. Served back at `/uploads/<filename>`.

## Quick test (curl)

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"ramesh","email":"ramesh@example.com","password":"secret123","role":"admin"}'

# Login -> copy the token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ramesh@example.com","password":"secret123"}'

TOKEN=<paste-token>

# Create author
curl -X POST http://localhost:3000/api/authors \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"George Orwell","bio":"English novelist"}'

# Create book
curl -X POST http://localhost:3000/api/books \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"1984","authorId":1,"publishedYear":1949}'

# Upload image
curl -X POST http://localhost:3000/api/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "image=@/path/to/photo.jpg"
```

See `requests.http` for ready-to-run requests (VS Code REST Client / JetBrains HTTP client).
