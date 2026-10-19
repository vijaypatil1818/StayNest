# StayNest — PG Accommodation Management System

A PG (paying-guest) accommodation platform with four roles — **admin**, **owner**, **tenant** and **security** — covering
property and room inventory, bookings, rent invoicing and payments, complaints and visitor logging.

- **Frontend** — React 19 + TypeScript, built with Vite 8, styled with Tailwind CSS v4.
- **Backend** — Spring Boot 3.3 (Java 17) with Spring Security + JWT, JPA/Hibernate, MySQL 8 and Flyway migrations.

---

New to the project? [PROJECT_GUIDE.md](PROJECT_GUIDE.md) explains the whole thing in plain language.
Design notes, SE/UML constructs and the invariant audit live in [ARCHITECTURE.md](ARCHITECTURE.md).

## Project layout

```
.
├── index.html              Vite entry document
├── src/                    React frontend
│   ├── App.tsx             Hash router + route guard
│   ├── context/            AuthContext (session, login/register/logout)
│   ├── services/           apiClient + one service per backend module, dataService (local demo store)
│   ├── pages/              Public pages, auth pages, per-role dashboards, feature modules
│   ├── components/         Navigation, modals, shared UI
│   └── types/              Shared domain types
└── backend/                Spring Boot API (see backend/README.md)
    └── src/main/
        ├── java/com/staynest/{controller,service,repository,entity,dto,security,config,exception}
        └── resources/db/migration/  Flyway V1–V4
```

---

## Requirements

| Tool | Version | Notes |
| :--- | :--- | :--- |
| Node.js | 18+ | tested on 24 |
| Java JDK | 17 or 21 | **not** 24+, see [A note on Java](#a-note-on-java) |
| Maven | 3.8+ | `brew install maven` |
| MySQL | 8.0+ | or Docker, which `make db-up` uses |
| make | any | ships with macOS Command Line Tools |

---

## Quick start

Everything is wrapped in a `Makefile`. `make` on its own lists the targets.

```bash
make setup && make db-up && make backend
```

Then, in a second terminal:

```bash
make frontend
```

Open `http://localhost:3000` and sign in with one of the [demo accounts](#demo-accounts).

### What those targets do

| Target | What it does |
| :--- | :--- |
| `make setup` | Copies `.env.example` to `.env` and generates a real `JWT_SECRET` |
| `make db-up` | Starts MySQL 8 in Docker using the credentials from `.env`, waits until it accepts connections |
| `make db-create` | Same, for a MySQL you installed yourself (Homebrew, apt) instead of Docker |
| `make backend` | Loads `.env` into the environment and runs the API on `:8080`; Flyway migrates on boot |
| `make frontend` | `npm install` if needed, then the Vite dev server on `:3000` |
| `make backend-test` | Backend tests against in-memory H2 — no MySQL required |
| `make test` | Frontend and backend tests |
| `make build` | Type check and production bundle |
| `make health` | `curl` the health endpoint |
| `make db-shell` | A `mysql` prompt against the StayNest database |
| `make stop` | Stop whatever is serving `:8080` and `:3000` — use when a target says the port is already in use |
| `make db-down` | Stop the database container, keeping its data |
| `make reset` | Delete the database container and its data |
| `make clean` | Remove `dist/` and `backend/target/` |

### Without Docker

If MySQL is installed directly (`brew install mysql && brew services start mysql`), use `db-create` in place of
`db-up`. It reads `.env`, so there is no second copy of the credentials to keep in sync:

```bash
make setup && make db-create && make backend
```

If your MySQL root account has a password, pass the flags through:

```bash
make db-create MYSQL_ROOT='-uroot -p'
```

Hibernate runs in `validate` mode and never alters the schema; Flyway owns it.

### Without make

The targets are thin wrappers. The equivalent by hand, noting that **Spring Boot does not read `.env`** — the
variables have to be exported into the environment:

```bash
set -a && . ./.env && set +a && cd backend && mvn spring-boot:run
```

```bash
npm install && npm run dev
```

### A note on Java

Spring Boot 3.3.4 predates JDK 24, and newer JDKs can fail at startup on class file versions. The `Makefile`
pins Java 21 via `/usr/libexec/java_home -v 21` when that exists. Elsewhere, set `JAVA_HOME` yourself.

### npm scripts

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Vite dev server on port 3000 with the `/api` proxy |
| `npm run build` | Production bundle into `dist/` |
| `npm run preview` | Serve the built bundle |
| `npm run lint` | `tsc --noEmit` type check |
| `npm test` | `node --test` over `src/**/*.test.ts` |
| `npm run clean` | Remove `dist/` |

---

## Demo accounts

`DataInitializer` seeds these on every non-production boot, alongside three PG properties and seven rooms.
The login page has one-click buttons for the first four.

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@staynest.com` | `Admin@123` |
| Owner | `owner@staynest.com` | `Owner@123` |
| Owner | `owner2@staynest.com` | `Owner2@123` |
| Tenant | `tenant@staynest.com` | `Tenant@123` |
| Security | `security@staynest.com` | `Security@123` |

> **The seeder is gated behind `@Profile("!prod")`.** Run any real deployment with `SPRING_PROFILES_ACTIVE=prod`
> so these well-known passwords are never created.

---

## API

All endpoints are under `/api/v1`. Authentication is a `Bearer` JWT in the `Authorization` header, issued by
`/auth/login` and `/auth/register` and valid for 24 hours by default.

### Auth

| Method | Path | Access |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | public |
| `POST` | `/auth/login` | public |
| `GET` | `/auth/me` | authenticated |

### PGs and rooms

| Method | Path | Access |
| :--- | :--- | :--- |
| `GET` | `/pgs`, `/pgs/{id}`, `/pgs/{pgId}/rooms` | public |
| `POST` `PUT` `DELETE` | `/pgs/**` | admin, owner |
| `GET` | `/rooms`, `/rooms/{id}` | public |
| `POST` | `/pgs/{pgId}/rooms` | admin, owner |
| `PUT` `DELETE` | `/rooms/{id}` | admin, owner |

### Bookings

| Method | Path | Access |
| :--- | :--- | :--- |
| `POST` | `/bookings` | authenticated |
| `GET` | `/bookings`, `/bookings/{id}` | authenticated |
| `PATCH` | `/bookings/{id}/status` | authenticated |
| `DELETE` | `/bookings/{id}` | authenticated |

### Rent payments

| Method | Path | Access |
| :--- | :--- | :--- |
| `POST` | `/rent-payments` | admin, owner |
| `GET` | `/rent-payments`, `/rent-payments/{id}`, `/rent-payments/overdue` | authenticated |
| `POST` | `/rent-payments/{id}/pay` | authenticated |
| `PATCH` | `/rent-payments/{id}/status` | admin, owner |
| `DELETE` | `/rent-payments/{id}` | admin, owner |

### Health

`GET /api/v1/health` — public liveness probe.

**Row-level scoping.** Endpoint roles are only the first gate. The service layer additionally narrows every read and
write to the caller: tenants see only their own bookings and invoices, owners only records belonging to PGs they own,
and admins see everything. A tenant-supplied `tenantId` query parameter is ignored rather than trusted.

---

## How the frontend talks to the backend

`src/services/apiClient.ts` attaches the JWT from `localStorage`, and on any `401` clears the token and fires a
`staynest_auth_expired` event that `AuthContext` listens for to end the session.

Each module has a thin service (`pgService`, `roomService`, `bookingService`, `rentPaymentService`) that maps backend
DTOs to the frontend types in `src/types/index.ts` and prefixes numeric backend ids (`pg-1`, `rm-4`, `inv-12`, `usr-3`).

`src/services/dataService.ts` is a localStorage-backed store holding the demo dataset. It serves two purposes:

1. **Read-through cache / offline fallback.** If the backend is unreachable, list views fall back to the cached data
   rather than rendering empty. Writes fall back only when the request never reached the server; if the server
   replied and rejected it (no permission, validation failure), `apiClient` throws an `ApiError` and the service
   surfaces it rather than writing to the local store and reporting a success that does not survive a reload.
2. **Backing store for modules without a backend yet** — complaints, visitors, notifications and reports are
   frontend-only. There are no tables, entities or endpoints for them.

Login has a matching offline path: with the backend down you can still sign in as a demo persona, but **only with the
correct password** — an unreachable server is not a free pass.

---

## Database schema

Flyway migrations in `backend/src/main/resources/db/migration`:

| Migration | Adds |
| :--- | :--- |
| `V1__init_schema.sql` | `users`, `pgs`, `rooms` |
| `V2__pg_room_enhancements.sql` | PG presentation fields (tagline, images, rules, check-in/out) and room detail fields |
| `V3__booking_management.sql` | `bookings` |
| `V4__rent_payment_management.sql` | `rent_payments` |

---

## Tests

Backend integration and repository tests run against in-memory H2 in MySQL compatibility mode
(`application-test.properties`), with the same Flyway migrations applied:

```bash
cd backend && mvn test
```

Covering auth, PG/room CRUD and ownership rules, bookings, and rent payment invoicing, recording and authorization.

The frontend uses Node's built-in test runner, no framework:

```bash
npm test
```

Coverage there is thin — `npm run lint` (`tsc --noEmit`) is the main frontend check.

---

## Troubleshooting

### `Access denied for user 'staynest_user'@'localhost' (using password: YES)`

Visible as a long Spring stack trace ending in `SQL State : 28000 / Error Code : 1045`. Everything above it —
`UnsatisfiedDependencyException` on `jwtAuthenticationFilter`, `customUserDetailsService`, `userRepository`,
`jpaSharedEM_entityManagerFactory`, `Unable to start embedded Tomcat` — is Spring unwinding from this one cause.
Read the bottom of the trace first.

MySQL is running and answered; it rejected the login. Either the user does not exist, or its password differs from
`DB_PASSWORD` in `.env`. Both are repaired by:

```bash
make db-create
```

The target is idempotent and resets the password, so it fixes the mismatch case too. To see which it was:

```bash
mysql -uroot -e "SELECT user, host FROM mysql.user WHERE user='staynest_user';"
```

The `@'localhost'` in the message also tells you the server is a local install, not the Docker container — a
container reports the Docker gateway address instead.

### `Access denied for user 'root'@'localhost' (using password: NO)` from `make db-create`

Your MySQL root account has a password, and `db-create` defaulted to connecting without one. Pass the flag so it
prompts:

```bash
make db-create MYSQL_ROOT='-uroot -p'
```

It has to go **on the `make` command line**. A plain shell assignment on its own line does not reach `make`:

```bash
MYSQL_ROOT='-uroot -p'   # does nothing — make never sees this
```

Only exported variables cross into `make`, so `export MYSQL_ROOT='-uroot -p'` works too.

### `Communications link failure` / `Connection refused`

Nothing is listening on 3306. `make db-up` (Docker) or `brew services start mysql` (local).

### The backend starts but every request 401s

The JWT secret changed since the token was issued — `make setup` generates a new one each time `.env` is created.
Sign out and in again, or clear `staynest_jwt_token` from browser local storage.

### Frontend loads but all data is empty, console shows 502

The dev proxy cannot reach the backend. Check `make health`, and that `BACKEND_URL` in `.env` matches where the
API is actually listening.

### `UnsupportedClassVersionError` or a ByteBuddy failure at startup

The JDK is too new for Spring Boot 3.3.4. Use Java 17 or 21 — see [A note on Java](#a-note-on-java).

---

## Configuration reference

| Variable | Used by | Default |
| :--- | :--- | :--- |
| `DB_URL` | backend | `jdbc:mysql://localhost:3306/staynest_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `DB_USERNAME` | backend | `root` |
| `DB_PASSWORD` | backend | `root` |
| `SERVER_PORT` | backend | `8080` |
| `JWT_SECRET` | backend | a built-in development key — **override in any deployment** |
| `JWT_EXPIRATION_MS` | backend | `86400000` (24h) |
| `SPRING_PROFILES_ACTIVE` | backend | unset; set to `prod` to disable demo seeding |
| `BACKEND_URL` | Vite dev server | `http://localhost:8080` |
| `VITE_API_BASE_URL` | frontend build | empty (same-origin; use the dev proxy) |
| `DISABLE_HMR` | Vite dev server | unset |

`.env` is **not** read automatically by Spring Boot — the `make` targets source it into the environment before
launching the backend, and running `mvn` directly means exporting the variables yourself. The Vite config does
read `.env` (via `loadEnv`), so `BACKEND_URL` and `VITE_API_BASE_URL` work without any extra step.

CORS is configured in `backend/.../config/CorsConfig.java` for `http://localhost:5173` and `http://localhost:3000`.
Add your origin there before deploying the frontend separately from the API.

---

## Production checklist

- [ ] `SPRING_PROFILES_ACTIVE=prod` — disables the demo seeder
- [ ] `JWT_SECRET` generated with `openssl rand -hex 32`, not the built-in default
- [ ] Real `DB_USERNAME` / `DB_PASSWORD`, not the `root`/`root` fallback
- [ ] Deployment origin added to `CorsConfig`
- [ ] `spring.jpa.show-sql` and the `DEBUG` log levels in `application.properties` turned down
