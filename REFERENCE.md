# HealthAera-lite — Master Reference (cheat-sheet)

> Companion to `notes/` — **not** a replacement. Use this to *check your recall* after you've
> tried to explain a concept from memory. Grows one day at a time as we complete each lesson.
> ⚑ = a topic you got wrong once; expect a re-quiz.

---

## Day 1 — HTTP · REST · Status codes · Idempotency

### HTTP in one picture
Request = **method + path + headers + (optional body)**. Response = **status + headers + (optional body)**.
Stateless: every request carries everything the server needs (server remembers nothing between calls).

```
CLIENT ──  GET /appointments/42   Host:…   Authorization: Bearer … ──▶ SERVER
CLIENT ◀── 200 OK   Content-Type: application/json   {…appointment…}  ── SERVER
```

### REST = nouns in the URL, verbs are the method
- **URL = the resource (a noun).  HTTP method = the action (verb).  Body = the data/change.**

| Method | `/appointments` | `/appointments/42` | Idempotent? | Safe? |
|--------|-----------------|--------------------|:-----------:|:-----:|
| GET    | list all        | read one           | ✅ | ✅ |
| POST   | create          | —                  | ❌ | ❌ |
| PUT    | —               | **replace whole** resource | ✅ | ❌ |
| PATCH  | —               | **partial** update | usually ❌ | ❌ |
| DELETE | —               | delete one         | ✅ | ❌ |

- ⚑ **No verbs in URLs.** `POST /appointments/42/markCompleted`, `/getAppointment`, `/createX`, `/42/cancel` = **RPC-style, not REST**. Renaming the verb (`done`, `complete`) doesn't fix it — *remove* it.
  ✅ `PATCH /appointments/42` with body `{ "status": "completed" }`.
- **Mnemonic:** *if there's a verb in your URL, it's probably not RESTful.*

### Idempotency
- **Definition:** calling the same request N times leaves the server in the **same state** as calling it once.
- **It's about STATE, not the RESPONSE.** 1st `DELETE` → `204`; 2nd → `404` is *fine* — different response, same state → still idempotent.
- Idempotent: GET, PUT, DELETE. **Not** idempotent: POST (3 retries = 3 bookings).
- **Making POST retry-safe → idempotency key.** Stripe: send a key with `POST /charges`; a repeat key returns the *original* result instead of double-charging. (Your "Book appointment" has the same duplicate-booking risk.)

### Status codes
| Class | Codes | Meaning |
|-------|-------|---------|
| 2xx success | `200` OK · `201` Created (return new resource / `Location`) · `204` No Content (e.g. after DELETE) | it worked |
| 4xx client error | `400` Bad Request · `401` · `403` · `404` Not Found · `409` Conflict | *you* messed up |
| 5xx server error | `500` Internal Server Error · `503` Service Unavailable | *server* messed up |

- ⚑ **401 vs 403** (the classic trap):

| Code | Real meaning | Question it answers |
|------|--------------|---------------------|
| **401** Unauthorized | **un-authentic*ated*** (bad/missing/expired login) | **"Who are you?"** |
| **403** Forbidden | **authentic*ated* but not allowed** | **"I know you — but no."** |

  - 401 is a **misnomer** — it literally means *unauthenticated*. Mnemonic: **401 = authe*N*tication, 403 = authori*Z*ation.**
  - Expired/invalid token → **401**. Logged in but reaching for someone else's record → **403**.

### Express + middleware
- Middleware = functions that run on **every request, in registration order**, before the handler. Each must call `next()` **or** send a response.
- `express.json()` parses a JSON body into `req.body`.
  - **Malformed** JSON → middleware throws → Express returns **`400` before your handler runs**.
  - **Missing/wrong `Content-Type`** → body isn't parsed → `req.body` is **`{}`** (an empty object, *not* `undefined`).
- Keep **`app.js` (routes) separate from `server.js` (listen)** so tests can import the app without opening a port.

### The API you built — `project/src/app.js`
| Endpoint | Does | Success code |
|----------|------|:------------:|
| `GET /appointments` | list | `200` |
| `GET /appointments/:id` | one, else `404` | `200`/`404` |
| `POST /appointments` | create (validates required fields → `400`) | `201` |
| `PATCH /appointments/:id` | partial update, else `404` | `200`/`404` |
| `DELETE /appointments/:id` | delete | `204` |

**Design decisions you can defend:**
- `DELETE` returns `204` **even if already gone** → idempotent + safe for auto-retrying clients.
- `PATCH` strips `id` from the body before merging → prevents **Mass Assignment** (a.k.a. over-posting; OWASP API Top 10; the 2012 Rails/GitHub hack). Fix = **allow-list** the updatable fields.
- `id: nextId++` is safe **only** because Node runs it synchronously on one thread. Add an `await` between *read* and *use* and the event loop can interleave another request → **duplicate IDs**. Real fix = let the DB generate IDs (Day 2).

### Gotchas you actually hit
- `req.params.id` is a **string** → `Number()` it before `===` comparing to a numeric id.
- **Always `return` after you send a response** in a branch, or Node throws *"Cannot set headers after they are sent."*
- Idempotency ≠ identical responses (it's about state).
- A Node "race condition" only appears once there's an `await` between reading and using shared state.

### Resume bullet unlocked
- *"Designed RESTful APIs with correct HTTP semantics, status codes, and idempotent endpoints."*

---

## Day 2 — PostgreSQL · Tables · Data types · Primary & Foreign keys

### The 3 ideas
**Typed columns** (every column has a fixed type) · **primary key** (unique + NOT NULL, auto-generated, one per table, auto-indexed) · **foreign key** (a value that must reference a row that really exists).

### Anatomy of a table
```sql
CREATE TABLE <name> (
  <col>  <TYPE>  <constraints>,   -- name → type → rules; comma between columns
  <col>  <TYPE>  <constraints>    -- NO comma after the last column
);
```
- `INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY` — DB hands out the id atomically from an internal sequence (replaces app-side `nextId++`).
- `TEXT NOT NULL` — required string. `TIMESTAMPTZ` — timestamp **with** time zone (prefer over `TIMESTAMP` for real apps).
- `DEFAULT 'booked'` — value used when an insert **omits** the column (SQL strings use **single** quotes).
- `CHECK (status IN ('booked','completed','cancelled'))` — rejects any value outside the allowed set.
- `patient_id INTEGER NOT NULL REFERENCES patients(id)` — a foreign key.

### Primary key
- Guarantees **unique + NOT NULL**. One per table. **Auto-indexed** → fast lookup by id.
- `GENERATED ALWAYS AS IDENTITY` is atomic, survives restarts, and works across multiple app instances.
- ⚑ The sequence can have **gaps** (a failed/rolled-back insert still advances it) — never assume ids are consecutive, only that they're unique.

### Foreign key — guards BOTH directions ⚑
| You do… | The FK does… |
|---|---|
| INSERT/UPDATE a child row with a `patient_id` | rejects it unless that patient **exists** — "can't reference a ghost" |
| DELETE a parent row that still has children | rejects it (default `NO ACTION`/`RESTRICT`) — can't orphan the children |

- Direction is one-way: **child → parent** (`appointments.patient_id → patients(id)`). The child promises the parent it points at is real.
- This is **referential integrity** — enforced by the DB, can't be bypassed by *any* writer.
- Postgres **auto-names** the constraint `<table>_<column>_fkey` (e.g. `appointments_patient_id_fkey`) → tells you exactly which relationship broke.
- Override delete behavior with `ON DELETE CASCADE` (delete children too) / `SET NULL` — Day 5.

### DB constraint vs app-side check ⚑ (classic interview)
An app-side "`SELECT` then `INSERT`" check is **weaker** than an FK because:
1. **Race (TOCTOU):** the referenced row can be deleted *between* your check and your insert → orphan slips in. The DB's check is **atomic** with the write.
2. **Not the only writer:** other services, migration scripts, cron jobs, or a manual `psql` session all bypass your Node check. The constraint guards **every** write.

> *"App validation is a convenience; the constraint is the guarantee. Checks race and can be bypassed — a database constraint can't."*

### Apply & test (Docker)
```bash
# apply the schema (prints CREATE TABLE ×3)
sudo docker exec -i healthaera-db psql -U postgres -d healthaera < project/db/schema.sql
# open an interactive session
sudo docker exec -it healthaera-db psql -U postgres -d healthaera
```
- Container: `healthaera-db` (postgres:16), host port **5433** → container 5432.
- psql: `\dt` list tables · `\d <table>` describe one · `\q` quit.
- Orphan insert error to recognize:
  `ERROR: …violates foreign key constraint "appointments_patient_id_fkey" — Key (patient_id)=(99) is not present in table "patients".`

### Gotchas you actually hit
- The `< project/db/schema.sql` redirect is resolved by **your shell**, not the container → run it from the repo root or use an absolute path.
- Don't paste the shell **prompt** (`user@host:$`) into the terminal along with the command.
- Column named `time` works (non-reserved keyword) but shadows the `TIME` type → prefer `scheduled_at`/`starts_at` in real schemas.
- Define **parent tables before child tables** — an FK can only reference a table that already exists.

### Resume bullet unlocked
- *"Designed a normalized relational schema in PostgreSQL with primary keys and foreign-key constraints enforcing referential integrity."*

---

## Roadmap (what's coming — detail added as we finish each day)

**Week 1 — Core backend (Node + Postgres):** 2 Postgres basics & schema · 3 SQL joins/pagination + `pg` · 4 indexes/EXPLAIN/N+1 · 5 transactions/ACID/migrations · 6 auth (bcrypt/JWT/RBAC) · 7 validation/logging + review
**Week 2 — Performance + infra:** 8 Redis · 9 caching/rate-limiting · 10 pooling/p95 · 11 Docker · 12 docker-compose · 13 WebSockets/chat · 14 GraphQL vs REST + CI/CD
**Week 3 — Distributed systems:** 15 microservices · 16 clean architecture · 17 Kafka/Redpanda · 18 event-driven flow · 19 delivery guarantees/DLQ · 20 Kubernetes · 21 API gateway + review
**Week 4 — Remaining + interview mode:** 22 Rust basics · 23 Tokio/Axum · 24 RAG · 25 React/Next refresh · 26–27 system design · 28–29 resume-bullet drills · 30 full mock interview
