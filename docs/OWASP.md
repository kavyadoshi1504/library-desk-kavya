# OWASP Top 10 against the Library API

| # | Risk | What defends it here | Gap or follow-up |
|---|------|----------------------|------------------|
| A01 | Broken access control | `AuthGuard` + `PermissionGuard` on every controller; deny by default (a route with no decorator is 403); loans are scoped by the signed-in member in the `where` clause and an out-of-scope loan is 404; proven by `idor.e2e-spec.ts` and `loans.e2e-spec.ts` | Roles are read from the database on every request, so a role change applies immediately |
| A02 | Cryptographic failures | bcrypt password hashes; session secret from `.env`; cookie is `Secure` in production; no secrets in Git (`.gitignore`, `.env.example` test) | TLS is terminated by the reverse proxy in deployment, not by the app |
| A03 | Injection | Prisma parameterises every query; the only raw SQL uses `$queryRaw` tagged templates; sort fields are whitelisted so a client string never reaches `orderBy`; ValidationPipe with whitelist + forbidNonWhitelisted | No `$queryRawUnsafe` anywhere |
| A04 | Insecure design | Loan transition map; limits and thresholds are versioned settings; append-only `loan_events` enforced by a database trigger; the lend runs in one transaction with row locks | |
| A05 | Security misconfiguration | `helmet` headers; Swagger reachable (docs only, no secrets); error filter hides internals (500 says "Something went wrong") | Turn Swagger off or protect it in production |
| A06 | Vulnerable components | Locked versions in `package-lock.json`; no dependency added without approval | Run `npm audit` before each release |
| A07 | Identification and authentication failures | bcrypt; lockout after N failures (a setting); same error for unknown email and wrong password, with a dummy bcrypt compare so timing matches; session regenerated at login; HttpOnly cookie; rate limit via `@nestjs/throttler` | No MFA |
| A08 | Software and data integrity failures | Migrations are in Git and reviewed; `migrate deploy` only on servers; uploads are type-checked by content | |
| A09 | Logging and monitoring failures | Failed upstream calls are logged without secrets; 500s are logged server-side | Failed logins are counted but not logged. Add a log line and alerting |
| A10 | SSRF | The only outbound call is Open Library, on a fixed host; the ISBN is validated by regex and URL-encoded; timeout and retries are bounded | |

Also covered: XSS (JSON API, `nosniff` from helmet, cover type checked by content), CSRF (SameSite=lax cookie, no cross-origin CORS enabled), upload limits (size from settings, 5 MB multer ceiling).
