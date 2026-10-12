# StayNest — Architecture & SE/UML Notes

Companion to the [README](README.md). The README says how to install and run; this says how it is
built and which software-engineering constructs it uses.

---

## 1. How it runs

Three processes, started in this order:

```
MySQL 8 (:3306)  ←  Spring Boot API (:8080)  ←  Vite dev server (:3000)
```

```bash
make setup && make db-up && make backend    # terminal 1
make frontend                                # terminal 2
```

What happens on a cold start:

1. `make setup` writes `.env` with a generated `JWT_SECRET`.
2. `make db-up` starts MySQL in Docker, built from the credentials in `.env`.
3. `make backend` sources `.env` into the environment (Spring Boot does not read `.env` itself),
   pins JDK 21, and boots. **Flyway** applies `V1`–`V4` and `DataInitializer` seeds 5 users, 3 PGs
   and 7 rooms. Hibernate runs `ddl-auto=validate` and never touches the schema.
4. `make frontend` serves the SPA and proxies `/api` → `:8080`, so there is no CORS hop in dev.

A request end to end:

```
Component → service (src/services/*.ts) → apiClient → /api proxy
   → JwtAuthenticationFilter → @PreAuthorize → Controller
   → Service (business rules + row-level scoping) → Repository → MySQL
```

---

## 2. Architecture

### Backend — layered (n-tier)

| Layer | Package | Responsibility |
| :--- | :--- | :--- |
| Controller | `controller` | HTTP only: bind, validate, delegate, return a DTO. No logic. |
| Service | `service` | Business rules, authorization, transactions. |
| Repository | `repository` | Spring Data JPA interfaces. No hand-written SQL. |
| Entity | `entity` | JPA-mapped domain objects. |
| DTO | `dto` | Request/response shapes at the boundary. |
| Security | `security` | JWT issue/verify, filter chain, user lookup. |

The rule that makes it a real layering: **entities never cross the HTTP boundary**. Every response is
a DTO built by a `fromEntity` factory, so the persistence model can change without breaking clients,
and password hashes cannot leak by accident.

### Frontend — feature-sliced

`pages/` by role and module, `components/` for reuse, `context/AuthContext` for session state,
`services/` as the one place that knows the backend exists. Routing is hash-based in `App.tsx`
rather than a router dependency.

### The dual data source

`src/services/dataService.ts` is a localStorage store that serves two distinct purposes:

1. **Offline fallback** for reads, so the UI is not empty when the API is down.
2. **The actual backing store** for complaints, visitors, notifications and reports — these have no
   tables, entities or endpoints yet.

Writes behave differently from reads: a **4xx** is surfaced to the user, while a **5xx** falls back
to the local store. Without that split, a rejected write would be written locally and reported as a
success that vanishes on the next reload.

---

## 3. SE fundamentals applied

**Separation of concerns / layered architecture** — see the table above.

**Dependency injection** — all collaborators arrive through constructors, never field injection, so
every class can be built in a test without a container.

**Design patterns**
| Pattern | Where |
| :--- | :--- |
| Repository | `UserRepository`, `BookingRepository`, … abstract persistence away from services |
| DTO | `dto/*` isolate the wire format from the domain model |
| Factory method | `RentPaymentResponse.fromEntity(…)` and siblings |
| Strategy (filter chain) | `JwtAuthenticationFilter` slots into Spring Security's chain |
| Singleton | `apiClient`, `dataService`, and Spring's default bean scope |
| Facade | the frontend `*Service` classes hide HTTP, id mapping and fallback behind one call |

**Defence in depth** — authorization is checked twice. `@PreAuthorize` gates by *role* at the
controller; the service then narrows by *ownership*: a tenant sees only their own invoices, an owner
only PGs they own. A tenant-supplied `tenantId` query parameter is ignored rather than trusted.

**Stateless authentication** — `SessionCreationPolicy.STATELESS`; the JWT carries identity, so any
instance can serve any request. Passwords are BCrypt-hashed.

**Fail fast, fail loud** — `@Valid` on request DTOs, a `@RestControllerAdvice` turning exceptions into
consistent JSON, and DB `CHECK` constraints as the last line.

**Versioned, forward-only migrations** — Flyway `V1`–`V4`. The schema is reproducible from zero on
any machine, which is why `ddl-auto` is `validate` and not `update`.

**Testing** — 81 backend tests across integration (`MockMvc` + real JWT) and repository layers, run
against in-memory H2 with the same migrations applied.

---

## 4. UML artefacts

The app ships these in-product under **SE & UML Docs** in the navbar
([`UMLDocsModal.tsx`](src/components/modals/UMLDocsModal.tsx)): use case diagram, class diagram,
state machine, OCL invariants, relational schema.

### Actors

`ADMIN` · `OWNER` · `TENANT` · `SECURITY` — modelled as a single `users` table with a `role`
discriminator, constrained by `chk_user_role`.

### State machines

Both are enforced as DB `CHECK` constraints *and* as service-layer transition rules.

```
Booking:  PENDING ──approve──→ APPROVED ──→ COMPLETED
             └────reject────→ REJECTED
             └────cancel────→ CANCELLED

Payment:  PENDING ──partial──→ PARTIALLY_PAID ──full──→ PAID
             └──due date passed──→ OVERDUE

Room:     AVAILABLE ⇄ PARTIALLY_OCCUPIED ⇄ OCCUPIED
                └──────→ MAINTENANCE
```

### OCL invariants — and where they actually hold

Documented in the modal. Three of six are genuinely enforced; the rest are specified but not
implemented, which is worth knowing before relying on them:

| # | Invariant | Enforced? |
| :--- | :--- | :--- |
| 1 | `context Room inv: self.occupiedCount <= self.capacity` | ✅ DB `chk_room_occupancy` + `BookingService` capacity check |
| 2 | `context Room inv: self.monthlyRent > 0` | ✅ DB `chk_room_rent` |
| 3 | `context Booking inv: self.moveOutDate > self.moveInDate` | ❌ no check in service, DTO or schema |
| 4 | `context Tenant inv: self.age >= 18` | ❌ no age or DOB validation anywhere in the backend |
| 5 | `context Payment inv: self.amount > 0` | ✅ `RentPaymentService.recordPayment` rejects `<= 0` |
| 6 | `context Tenant inv: self.activeRooms->size() <= 1` | ⚠️ partial — duplicates are blocked *per room*, not globally |

### Schema

```
users 1──* pgs 1──* rooms
  │          │        │
  └──* bookings ──────┘
         │
         └──* rent_payments
```

All child relations are `ON DELETE CASCADE`. `rooms` carries a unique index on `(pg_id,
room_number)`; `rent_payments` is unique on tenant + billing month + year, which is what makes
duplicate invoicing impossible rather than merely unlikely.

---

## 5. Known gaps

- Complaints, visitors, notifications and reports are frontend-only — no persistence.
- OCL-3, OCL-4 and (partly) OCL-6 are documented but unimplemented.
- `BookingService.createBooking` assigns the booking to the caller unless they are an `ADMIN`, so an
  `OWNER` booking a room books it for themselves.
- Frontend test coverage is one file; `tsc --noEmit` is the real check.
