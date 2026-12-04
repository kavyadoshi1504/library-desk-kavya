# Library Desk

Backend API for a library: books, members, loans and fines.

## Stack
NestJS 10, TypeScript (strict), PostgreSQL 16, Prisma 5, Redis 7,
express-session, bcrypt, Jest, supertest, exceljs, Swagger.

## Setup
1. `nvm use`
2. `cp .env.example .env` and fill in real values. Copy it to `backend/.env` too.
3. Start the databases:
   - `docker run -d --name library-pg -e POSTGRES_PASSWORD=<from .env> -e POSTGRES_DB=library -p 5432:5432 postgres:16`
   - `docker run -d --name library-redis -p 6379:6379 redis:7`
   - `docker exec library-pg createdb -U postgres library_test`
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
