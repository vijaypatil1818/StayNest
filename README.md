# StayNest — PG Accommodation Management System

A PG (paying-guest) accommodation platform with four roles — **admin**, **owner**, **tenant** and **security** — covering
property and room inventory, bookings, rent invoicing and payments, complaints and visitor logging.

- **Frontend** — React 19 + TypeScript, built with Vite 8, styled with Tailwind CSS v4.
- **Backend** — Spring Boot 3.3 (Java 17) with Spring Security + JWT, JPA/Hibernate, MySQL 8 and Flyway migrations.

---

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

| Tool | Version |
| :--- | :--- |
| Node.js | 18+ (tested on 24) |
| Java JDK | 17+ |
| Maven | 3.8+ |
| MySQL | 8.0+ |

---

## Quick start

### 1. Configure environment

```bash
cp .env.example .env
```

Fill in `DB_PASSWORD` and generate a real `JWT_SECRET`:

```bash
openssl rand -hex 32
```

### 2. Create the database

```sql
CREATE DATABASE IF NOT EXISTS staynest_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'staynest_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON staynest_db.* TO 'staynest_user'@'localhost';
FLUSH PRIVILEGES;
```

Flyway creates and migrates the tables on first boot; Hibernate runs in `validate` mode and never alters the schema.

### 3. Start the backend

```bash
cd backend && mvn spring-boot:run
```

Serves `http://localhost:8080`. Check it:

```bash
curl http://localhost:8080/api/v1/health
```

### 4. Start the frontend

```bash
npm install && npm run dev
```

Serves `http://localhost:3000`. The dev server proxies `/api` to `BACKEND_URL` (default `http://localhost:8080`),
so no CORS setup is needed in development.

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

CORS is configured in `backend/.../config/CorsConfig.java` for `http://localhost:5173` and `http://localhost:3000`.
Add your origin there before deploying the frontend separately from the API.

---

## Production checklist

- [ ] `SPRING_PROFILES_ACTIVE=prod` — disables the demo seeder
- [ ] `JWT_SECRET` generated with `openssl rand -hex 32`, not the built-in default
- [ ] Real `DB_USERNAME` / `DB_PASSWORD`, not the `root`/`root` fallback
- [ ] Deployment origin added to `CorsConfig`
- [ ] `spring.jpa.show-sql` and the `DEBUG` log levels in `application.properties` turned down
