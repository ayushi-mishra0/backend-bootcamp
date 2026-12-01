# Progress

Current day: 3
Interview: January 2027

## Completed days
- Day 1 — HTTP, REST design, status codes, idempotency, Express + middleware → in-memory appointments CRUD (`project/src/app.js`)
- Day 2 — PostgreSQL basics: data types, primary keys, foreign keys, referential integrity → designed + applied patients/providers/appointments schema (`project/db/schema.sql`), running in Docker (`healthaera-db`, postgres:16, host port 5433)

## Quiz scores
| Day | Topic | Test 1 (concept) | Test 2 (after build) |
|-----|-------|------------------|----------------------|
| 1 | HTTP / REST / status codes / idempotency | 7/10 — strong, 2 corrections | 9/10 — excellent |
| 2 | PostgreSQL schema / PK / FK / constraints | 7/10 — FK direction fuzzy at first | 9/10 — strong, nailed race-condition reasoning |

## WEAK topics (revisit)
- **401 vs 403** — initially flipped them. 401 = *unauthenticated* ("who are you?" — no/invalid/expired login); 403 = *authenticated but forbidden* ("I know you, but no"). → re-quiz on Day 6 (Auth).
- **REST URL design** — verbs don't belong in URLs. Path = noun (resource), method = verb, body = the change. → re-quiz on Day 3.
- **Foreign keys are bidirectional** — in the warm-up only recalled the *delete* side (can't delete a referenced parent); fuzzy on the *insert* side (can't reference a non-existent parent). Solid on both by Test 2. → light re-check on Day 5 (`ON DELETE CASCADE`).

## Resume bullets I can confidently explain
- "Designed RESTful APIs with correct HTTP semantics, status codes, and idempotent endpoints." (Day 1)
- "Designed a normalized relational schema in PostgreSQL with primary keys and foreign-key constraints enforcing referential integrity." (Day 2)
