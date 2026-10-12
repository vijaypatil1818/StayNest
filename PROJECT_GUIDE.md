# StayNest — The Complete Guide

A plain-language walkthrough of the whole project: what it is, how every piece works, and why each
choice was made. Written so you can read it once and then explain the project to someone else.

- [README.md](README.md) — install and run instructions
- [ARCHITECTURE.md](ARCHITECTURE.md) — the condensed technical reference
- **This file** — the full explanation

---

## 1. What is StayNest?

A **PG** (paying guest) is shared rented accommodation — common in Indian cities, where students and
young professionals rent a bed or a room in a house, usually with meals and Wi-Fi included.

Running one today means a notebook and a WhatsApp group. The owner writes down who lives in which
room, chases rent by message, forgets who complained about the geyser, and has no record of who
walked through the gate. The tenant has no receipt, no written complaint trail, and no way to compare
PGs before moving in.

**StayNest turns all of that into one web application.** Owners list their properties and rooms,
tenants discover and book them, rent is invoiced and paid inside the system, complaints get a ticket
number, and the security guard logs every visitor.

The one-line version:

> A web platform where PG owners manage properties, rooms, tenants and rent, and tenants find and
> book accommodation, pay rent and raise complaints — with role-based access for four kinds of user.

---

## 2. Who uses it

Four roles. Each sees a completely different app after logging in.

### 🛡️ Admin — runs the platform
The person who operates StayNest itself, not any one PG.

Dashboard · Users & Roles · PG Properties · Rooms & Beds · Bookings · Rent & Payments · Complaints ·
Visitors Log · Reports & Analytics · Settings

**Sees everything, across every PG.**

### 🏠 Owner — runs their own PGs
Lists properties, sets up rooms, approves bookings, raises invoices, handles complaints.

Dashboard · My PGs · Rooms & Beds · Bookings · Tenants Directory · Rent & Invoices · Complaints ·
Visitors Log · Reports · Settings

**Sees only the PGs they own.** Owner A cannot see Owner B's tenants, rooms or money.

### 🧑 Tenant — lives there
Finds a PG, applies for a room, pays rent, raises complaints, registers guests.

Dashboard · Find a PG · My Bookings · My Room & Bed · Rent & Payments · Complaints · Visitor Passes ·
My Profile (KYC) · Settings

**Sees only their own data.** Their bookings, their invoices, their complaints.

### 👮 Security — mans the gate
The simplest role. No money, no bookings.

Gate Dashboard · Visitor Records · Check In Guest · Check Out Guest

> **KYC** = "Know Your Customer", the identity verification (Aadhaar, PAN) a tenant submits before
> moving in.

---

## 3. The big picture

Three separate programs that talk to each other:

```
   YOUR BROWSER                 THE SERVER                  THE DATABASE
  ┌──────────────┐            ┌──────────────┐            ┌──────────────┐
  │   Frontend   │  requests  │   Backend    │  queries   │   MySQL      │
  │   React app  │ ─────────▶ │ Spring Boot  │ ─────────▶ │   5 tables   │
  │   port 3000  │ ◀───────── │  port 8080   │ ◀───────── │  port 3306   │
  └──────────────┘    JSON    └──────────────┘    rows    └──────────────┘
    what you see            rules and security          permanent storage
```

A restaurant analogy, because it maps almost exactly:

| Part | Restaurant | Why it is separate |
| :--- | :--- | :--- |
| **Frontend** | The dining room and menu | It is pretty, but it must never be trusted — anyone can edit what happens in their own browser |
| **Backend** | The kitchen | Decides what is allowed. Checks every order. This is where the real rules live |
| **Database** | The pantry | Remembers everything permanently, even when the power goes off |

**The single most important idea in the whole project:** the frontend is a *convenience*, not a
guard. Hiding a button does not stop anyone — they can open the browser console and call the server
directly. So every rule is enforced **again** in the backend, where the user cannot reach it. Section
7 shows exactly how.

---

## 4. The technologies, and why each one

### Frontend

| Tool | What it does | Why |
| :--- | :--- | :--- |
| **React** | Builds the screen out of reusable "components" | A room card is written once and reused for all 7 rooms |
| **TypeScript** | JavaScript that checks types before running | Catches `rent` being text instead of a number at write time, not in front of a user |
| **Vite** | Dev server and bundler | Starts instantly; rebuilds the page the moment you save |
| **Tailwind CSS** | Styling via small utility classes | Styles sit next to the markup instead of in a separate file that drifts out of sync |
| **Recharts** | The dashboard charts | Drawing charts by hand is a project of its own |
| **lucide-react** | The icons | — |

### Backend

| Tool | What it does | Why |
| :--- | :--- | :--- |
| **Java 21** | The language | Required by Spring Boot 3.3. Newer JDKs break it — see §11 |
| **Spring Boot** | The web framework | Handles HTTP, security and database wiring so the code is business rules, not plumbing |
| **Spring Security** | Login and permissions | Battle-tested. Hand-rolled auth is how projects get broken into |
| **JWT** | The login token | Explained in §7 |
| **BCrypt** | Password hashing | Deliberately *slow*, which makes guessing passwords expensive |
| **JPA / Hibernate** | Maps Java objects to table rows | Write `room.setRent(8000)` instead of `UPDATE rooms SET ...` |
| **Flyway** | Database migrations | Explained in §6 |
| **MySQL 8** | The database | — |
| **Maven** | Build tool | Downloads libraries, compiles, runs tests |

---

## 5. The folder tour

```
StayNest/
├── Makefile              every run command (make, make db-up, make backend…)
├── README.md             how to install and run
├── ARCHITECTURE.md       condensed technical reference
├── PROJECT_GUIDE.md      this file
├── .env.example          template for passwords and secrets
│
├── src/                  ══ FRONTEND ══
│   ├── App.tsx             decides which page to show for the current URL
│   ├── types/              shared shapes (what a Booking looks like)
│   ├── context/
│   │   └── AuthContext     who is logged in; every component can ask
│   ├── services/           the ONLY files that know the server exists
│   │   ├── apiClient.ts      sends requests, attaches the login token
│   │   ├── pgService.ts      …one per feature
│   │   └── dataService.ts    local demo data (see §9)
│   ├── pages/              one folder per role + shared modules
│   └── components/         reusable pieces — buttons, modals, navbar
│
└── backend/              ══ BACKEND ══
    └── src/main/
        ├── java/com/staynest/
        │   ├── controller/   receives web requests
        │   ├── service/      the business rules  ← the important one
        │   ├── repository/   talks to the database
        │   ├── entity/       one class per table
        │   ├── dto/          the shapes sent over the network
        │   ├── security/     login, tokens, permissions
        │   └── config/       CORS, demo data seeding
        └── resources/
            ├── application.properties   settings
            └── db/migration/            V1–V4, the schema history
```

### Why the backend has so many folders

Each layer has exactly one job, and only talks to the next one down:

```
Controller  →  Service  →  Repository  →  Database
"a request    "is this    "fetch the
 arrived"      allowed?"   rows"
```

If you want to know *why a booking was rejected*, there is exactly one place to look: the **service**
layer. Rules are never scattered across controllers and screens. This is called **separation of
concerns**, and it is the single reason the codebase stays navigable as it grows.

---

## 6. The database

Five tables. Everything else lives in the browser for now (see §9).

```
users ──────1:N──────▶ pgs ──────1:N──────▶ rooms
  │                     │                     │
  └────────1:N────────▶ bookings ◀────────────┘
                           │
                           └──────1:N──────▶ rent_payments
```

Read `1:N` as "one to many": one PG has many rooms.

| Table | Holds | Key columns |
| :--- | :--- | :--- |
| `users` | All four roles in one table | `role` says which kind |
| `pgs` | Properties | `owner_id` points at a user |
| `rooms` | Beds and rooms inside a PG | `capacity`, `occupied_beds`, `rent`, `status` |
| `bookings` | A tenant's application for a room | `status` moves through a lifecycle |
| `rent_payments` | Monthly invoices and what was paid | `total/paid/pending`, `payment_status` |

### Flyway: why the schema is in files, not in your head

Instead of typing `CREATE TABLE` into MySQL by hand, the schema lives in four numbered files:

```
V1__init_schema.sql             users, pgs, rooms
V2__pg_room_enhancements.sql    extra display fields
V3__booking_management.sql      bookings
V4__rent_payment_management.sql rent_payments
```

On every startup Flyway checks which files have already run, applies the missing ones in order, and
records them. So:

- A teammate who clones the repo gets **the exact same database**, automatically.
- The schema has a history, like code does.
- Nobody has to remember "oh, you also need to add that column".

That is why `spring.jpa.hibernate.ddl-auto` is set to **`validate`** — Hibernate is told to *check*
that the tables match the code and then keep its hands off. Flyway owns the schema; Hibernate only
reads it.

### Constraints: rules the database refuses to break

The database enforces some rules itself, so even a bug in the Java cannot corrupt the data:

```sql
CHECK (occupied_beds <= capacity)   -- can never oversell a room
CHECK (rent > 0)                    -- no free or negative rent
UNIQUE (pg_id, room_number)         -- no two "A-203" in the same PG
UNIQUE (tenant, month, year)        -- nobody is billed twice for March
```

Think of it as a last line of defence. The service layer checks these too, but the database will
reject a bad row regardless of who asks.

---

## 7. How login and permissions actually work

### Step 1 — Registering

You type a password. The server **never stores it**. It runs it through BCrypt, which turns
`Admin@123` into something like `$2a$10$N9qo8uLOickgx2ZMRZo...` — a one-way transformation. There is
no "decrypt" function. Even someone who steals the entire database cannot read anyone's password.

### Step 2 — Logging in

You send your email and password. The server BCrypts what you typed and compares it to the stored
value. If they match, it issues a **JWT** — a JSON Web Token.

A JWT is a signed note. Imagine a wristband at a concert:

- It says who you are and when it expires (24 hours here).
- It is **signed** with a secret only the server knows.
- Anyone can *read* it, but nobody can *forge* or *alter* it — change one character and the signature
  stops matching, and the server rejects it.

So the server does not need to remember you between requests. Hand over a valid wristband and it
knows who you are. This is called **stateless** authentication, and it means you could run ten copies
of the server and any of them could serve any request.

### Step 3 — Every request after that

The browser stores the token and `apiClient.ts` attaches it to every request:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

### Step 4 — Two gates, not one

This is the part worth understanding properly. Permissions are checked **twice**, for different
things:

**Gate 1 — your role.** Are you the right *kind* of user?

```java
@PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")   // tenants rejected outright
public ResponseEntity<...> createInvoice(...)
```

**Gate 2 — your ownership.** Is this *your* data? Gate 1 lets every owner through, but Owner A must
not touch Owner B's property:

```java
if (currentUser.getRole() == UserRole.OWNER) {
    if (!pg.getOwner().getId().equals(currentUser.getId())) {
        throw new AccessDeniedException("...your own properties");
    }
}
```

Why both? Gate 1 is about *what kind of person you are*; Gate 2 is about *which rows you may touch*.
Checking only roles would let any owner invoice any tenant in the country.

There is a third detail that matters more than it looks. When a tenant asks for invoices, the server
**ignores** any `tenantId` they send and substitutes their own ID from the token:

```java
if (currentUser.getRole() == UserRole.TENANT) {
    invoices = repository.findByTenantId(currentUser.getId());  // not the requested id
}
```

Otherwise a tenant could ask for `?tenantId=7` and read a stranger's finances. **Never trust an ID
that came from the browser.**

---

## 8. Following one real action end to end

A tenant books a room. Here is every step.

**1 — The click.** `BookingModal.tsx` collects move-in date and room, calls `bookingService.create()`.

**2 — The service.** `src/services/bookingService.ts` converts frontend IDs (`"rm-4"`) into the
numbers the backend uses (`4`), and hands it to `apiClient`.

**3 — The request.** `apiClient` attaches the JWT and POSTs to `/api/v1/bookings`. In development
Vite forwards `/api` to port 8080, which is why there is no CORS problem locally.

**4 — The filter.** `JwtAuthenticationFilter` reads the token, verifies the signature, loads the
user, and tells Spring Security who is calling. An invalid token means a 401 here and no further.

**5 — The controller.** `BookingController.createBooking()` checks `@PreAuthorize("isAuthenticated()")`
and delegates. It contains no rules of its own.

**6 — The service, where the real work happens.** `BookingService` now checks, in order:

- Does the PG exist? Does the room exist?
- Does that room actually belong to that PG?
- Is the room `OCCUPIED` or under `MAINTENANCE`? → reject
- Are all beds full (`occupiedBeds >= capacity`)? → reject
- Does this tenant already have a pending/approved booking for this room? → reject
- Would this exceed capacity once pending bookings are counted? → reject

Any failure throws, and `GlobalExceptionHandler` turns it into a clean JSON error with the right HTTP
status instead of a Java stack trace.

**7 — Saving.** `BookingRepository.save()` becomes an `INSERT`. The booking starts as `PENDING`.
`@Transactional` means that if anything fails midway, *everything* rolls back — no half-written data.

**8 — The reply.** The entity is converted to a `BookingResponse` DTO and returned as JSON.

**9 — Back in the browser.** The response is mapped to frontend types, the local cache updates, the
modal closes and the booking appears as "Pending approval".

**10 — Later.** The owner opens Bookings and approves. The status moves `PENDING → APPROVED`, and the
room's `occupied_beds` increases.

### Why DTOs exist

Notice step 8 converts the entity into a `BookingResponse` before sending it. Why not send the entity
directly?

Because the `User` entity contains the **BCrypt password hash**. Send the entity and you serialise
that hash into JSON and out to the browser. The DTO is a deliberate, explicit list of what is safe to
expose — so leaking a field becomes something you must do on purpose, not something you forget to
prevent.

---

## 9. The parts that aren't finished

Being honest about this is more useful than pretending otherwise, and it is the kind of thing you
will be asked.

**Four features are frontend-only:** complaints, visitors, notifications and reports. They work in
the browser, but they are stored in `localStorage` — the browser's own small storage — via
`dataService.ts`. There are no tables, entities or endpoints for them. Clear your browser data and
they are gone, and they are not shared between computers.

**`dataService.ts` also acts as an offline cache.** If the backend is down, lists fall back to cached
data instead of showing an empty screen, so the UI can be demonstrated without a running server.

**Writes behave differently from reads**, and this distinction is deliberate:

| The server says | Meaning | What happens |
| :--- | :--- | :--- |
| **4xx** (403, 409…) | "I understood you, and the answer is no" | The error is **shown to the user** |
| **5xx** / no response | The server crashed or is down | Falls back to the local store |

Without that split, a rejected write would be saved locally and reported as a success — and then
vanish on the next reload, which is far more confusing than an honest error.

**Three documented OCL rules are not actually implemented** (see [ARCHITECTURE.md](ARCHITECTURE.md)):
move-out must be after move-in, tenants must be 18+, and one active room per tenant. They are written
in the UML documentation but nothing in the code enforces them.

---

## 10. Software-engineering concepts, in plain terms

**Layered architecture.** Controller → Service → Repository → Database, each layer talking only to
the next. Like a company: reception takes the call, the department decides, the archive fetches the
file.

**Dependency injection.** A class never builds the things it needs; they are handed in through its
constructor. `BookingService` does not create a `BookingRepository` — Spring supplies one. That means
a test can hand it a fake repository instead, and test the rules with no database at all.

**Design patterns** — named solutions to problems that recur everywhere:

| Pattern | In this project | In one line |
| :--- | :--- | :--- |
| Repository | `BookingRepository` | Hides "how we store things" behind plain method names |
| DTO | `BookingResponse` | A safe, deliberate shape for data crossing the network |
| Factory method | `BookingResponse.fromEntity()` | One standard way to build an object |
| Singleton | `apiClient` | Exactly one instance, shared |
| Facade | `bookingService.ts` | One simple call hiding several messy steps |

**Separation of concerns.** Every file has one job. Styling is not mixed into business rules; SQL is
not mixed into controllers.

**Defence in depth.** Multiple independent layers of protection — frontend hiding, role check,
ownership check, database constraint. Any one can fail without the system being compromised.

**Stateless design.** The server stores nothing about your session; the token carries it. Lets you
run many servers behind one address.

**Fail fast.** Reject bad input at the earliest possible moment — `@Valid` on the way in, rather than
discovering it three layers deep.

---

## 11. Running it

```bash
make setup && make db-up && make backend   # terminal 1
make frontend                               # terminal 2
```

Then open **http://localhost:3000**.

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@staynest.com` | `Admin@123` |
| Owner | `owner@staynest.com` | `Owner@123` |
| Tenant | `tenant@staynest.com` | `Tenant@123` |
| Security | `security@staynest.com` | `Security@123` |

These are created automatically on first startup by `DataInitializer`, along with 3 PGs and 7 rooms.
It is disabled when the `prod` profile is active, so real deployments never get known passwords.

**The Java version trap.** Spring Boot 3.3.4 predates JDK 24 and crashes on newer ones. You need Java
17 or 21. The Makefile finds a 21 automatically on both macOS and Linux.

**Testing:** `make test` runs 81 backend tests against a temporary in-memory database — no MySQL
needed, and your real data is untouched.

---

## 12. Questions you are likely to be asked

**Why separate the frontend and backend?**
They can be developed, tested, deployed and scaled independently. More importantly, security rules
live on the server where users cannot reach them. A phone app could reuse the same API tomorrow.

**Why JWT instead of sessions?**
Sessions require the server to remember every logged-in user. JWTs are self-contained, so any server
instance can handle any request — that is what makes scaling out possible.

**What stops a tenant reading another tenant's invoices?**
Two things. The service filters by the user ID taken from the **token**, and any `tenantId` sent by
the browser is ignored. See §7.

**Why Flyway instead of letting Hibernate create tables?**
`ddl-auto=update` is unpredictable and can silently destroy data. Flyway gives the schema a reviewable
version history, and makes every environment identical.

**Why is the password hashed and not encrypted?**
Encryption is reversible — if the key leaks, every password leaks. Hashing is one-way. The server
never needs the original password, only to check whether a new attempt hashes to the same value.

**What is the hardest part of the design?**
Keeping room occupancy correct when multiple bookings arrive at once. It is enforced in three places:
the service counts pending plus approved bookings, the room tracks `occupied_beds`, and the database
has `CHECK (occupied_beds <= capacity)` as a backstop.

**What would you build next?**
Move complaints and visitors to real database tables; implement the three unenforced OCL rules; add a
real payment gateway; add frontend tests.
