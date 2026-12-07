# Library Desk

Backend API for a library: books, members, loans and fines.

## Stack
NestJS 10, TypeScript (strict), PostgreSQL 16, Prisma 5, Redis 7,
express-session, bcrypt, Jest, supertest, exceljs, Swagger.

## Setup
1. `nvm use`
2. `cp .env.example .env` and fill in real values. Copy it to `backend/.env` too.
3. Start the databases: `docker compose up -d` (creates `library` and `library_test`)
Whole stack in Docker (Postgres, Redis, API, web): `docker compose --profile app up -d --build`, then open http://localhost:3000.
The plain `docker compose up -d` starts only Postgres and Redis.

## Tests
- Unit specs, changed files only: `cd backend && npx jest --onlyChanged`
- Unit specs, all: `npm test`
- HTTP tests (needs the test database migrated and seeded, see below): `npm run test:e2e`
- Type check: `npx tsc --noEmit`

Test database, once:
`set -a; source .env; set +a; DATABASE_URL="$TEST_DATABASE_URL" npx prisma migrate deploy && DATABASE_URL="$TEST_DATABASE_URL" npx prisma db seed`

## Docs
- Swagger: http://localhost:3001/api/docs
- Requests: `docs/library-desk.postman_collection.json`
- Security: `docs/OWASP.md`
- Backup check: `./scripts/backup-db.sh` then `./scripts/restore-check.sh <dump>`
4. `cd backend && npm install`
5. `npx prisma migrate dev`
6. `npx prisma db seed`
7. `npm run start:dev`

Swagger docs: http://localhost:3001/api/docs

## Rules followed
- Every response is an envelope: `{ success, data }` or `{ success, error: { code, message } }`.
- JSON keys and DB columns are snake_case. TypeScript is camelCase.
- Money is a decimal with a currency, never a float.
- Domain tables soft-delete (`deleted_at`). `loan_events` is append-only (DB trigger).
- Every list is paginated (default 20, max 100). Sort fields are whitelisted.
- Every number (loan days, fine per day, max loans, lockout limit) is a setting.
- Sessions live in Redis in an HttpOnly cookie. Passwords are hashed with bcrypt.
- Permissions: `books.edit`, `loans.manage`, `settings.edit`. Roles: admin, librarian, member.
- Out-of-scope records return 404.

## Tests
- Changed files only: `cd backend && npx jest --onlyChanged`
- Full run: `npm test` (one suite at a time)
- Type check: `npx tsc --noEmit`

## Layout
- `backend/prisma/schema/` Prisma models, split by area
- `backend/prisma/migrations/` SQL migrations, including the trigger
- `backend/src/<module>/` controller, service, module, dto, spec
- `backend/src/integrations/openlibrary/` interface, fake, real
- `scripts/` bash helpers

## Frontend
- Needs the API on :3001 and the seeded database (see Setup).
- `cd frontend && npm install && npm run dev` (http://localhost:3000)
- Component tests: `npm test`
- Playwright journey at 390/768/1280: `npx playwright install chromium`, then `SEED_PASSWORD=<your seed password> npm run test:e2e`. It backdates a loan through `docker exec library-pg psql`, so the Postgres container must be up.
