-- HealthAera-lite — database schema (Day 2)
-- Apply it with:
--   docker exec -i healthaera-db psql -U postgres -d healthaera < project/db/schema.sql
--
-- Remember the 3 ideas: typed columns · primary key (unique + not null, auto) · foreign key (real references).

-- ─────────────────────────────────────────────────────────────
-- TEMPLATE — study this one, then write the other two yourself.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE patients (
  id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- Postgres hands out the id atomically
  name  TEXT NOT NULL                                      -- typed + required
);

CREATE TABLE providers (
  id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- Postgres hands out the id atomically
  name  TEXT NOT NULL                                      -- typed + required
);

CREATE TABLE appointments (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  patient_id  INTEGER NOT NULL REFERENCES patients(id),
  provider_id INTEGER NOT NULL REFERENCES providers(id),
  time        TIMESTAMPTZ NOT NULL,
  status      TEXT DEFAULT 'booked'
);
-- When all three exist, prove the relationships work:
--   INSERT INTO patients (name)  VALUES ('Ayushi');
--   INSERT INTO providers (name) VALUES ('Dr. Rao');
--   INSERT INTO appointments (patient_id, provider_id, time) VALUES (1, 1, '2026-12-01 10:00+00');
--   -- then try an orphan and watch the FK reject it:
--   INSERT INTO appointments (patient_id, provider_id, time) VALUES (99, 1, now());  -- should FAIL
