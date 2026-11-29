# 30-Day Syllabus (project: HealthAera-lite — appointments, chat, notifications)

## Week 1 — Core backend (Node + PostgreSQL)
1. HTTP, REST design, status codes, idempotency, Express + middleware → in-memory appointments CRUD
2. PostgreSQL basics: tables, primary/foreign keys, data types → install Postgres (Docker), design patients/providers/appointments schema
3. SQL: joins, GROUP BY, pagination (LIMIT/OFFSET vs cursor) → connect Express to Postgres with `pg`
4. Indexes, EXPLAIN ANALYZE, N+1 queries → add indexes, measure before/after
5. Transactions, ACID, isolation, migrations → booking flow in a transaction, migrations tool
6. Auth: hashing (bcrypt), JWT, access vs refresh tokens, RBAC → login + role middleware (patient/provider/admin)
7. Validation, error handling, structured logging + WEEKLY REVIEW (blank-file rebuild + mock interview)

## Week 2 — Performance + infrastructure
8. Redis basics: data types, TTL → cache appointment lists
9. Caching strategies (cache-aside, invalidation), sessions, rate limiting → Redis rate limiter
10. Connection pooling, query optimization, measuring p95 latency → load test with autocannon/k6
11. Docker: images, containers, layers, Dockerfile → Dockerize the API
12. docker-compose, volumes, networks, env vars → API + Postgres + Redis in compose
13. WebSockets (Socket.IO), real-time chat, scaling sockets → patient–provider chat
14. GraphQL basics vs REST, CI/CD with GitHub Actions (lint + tests) + WEEKLY REVIEW

## Week 3 — Distributed systems (Microservices, Kafka, Kubernetes)
15. Microservices: why/when, monolith vs microservices, sync vs async communication, gRPC overview
16. Clean architecture (handler/service/repository) → split out a separate Node notification service
17. Kafka/Redpanda: topics, partitions, producers, consumers, consumer groups, offsets → run Redpanda in compose
18. Event-driven flow: main API publishes `appointment.created`, notification service consumes it
19. Delivery guarantees (at-least-once vs exactly-once), retries, dead-letter topics, idempotent consumers
20. Kubernetes basics: pods, deployments, services, configmaps, secrets → deploy to kind/minikube
21. API gateway, Envoy ext-authz concept, RBAC across services, testing with mocks + WEEKLY REVIEW

## Week 4 — Remaining topics + interview mode
22. Rust basics: ownership, borrowing, Result/Option
23. Tokio + Axum: async, Arc/Mutex shared state → tiny Rust endpoint
24. RAG concepts: embeddings, vector search, chunking, LangChain, streaming responses → mini RAG demo
25. React/Next.js refresh: rendering, hooks, re-render optimization, Redux-Saga (takeLatest)
26. System design basics: load balancing, caching layers, DB scaling, queues
27. System design practice: design HealthAera (chat + notifications + records)
28. Resume-bullet drill: defend every bullet (part 1)
29. Resume-bullet drill: defend every bullet (part 2) + behavioral questions (leading interns)
30. Full mock interview + final weak-topic revision
