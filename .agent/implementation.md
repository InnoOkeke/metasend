# Stablecoin SuperApp — Architecture Package

> Purpose: A self-contained architecture package to implement Airtime & Bills, Fincra Virtual Accounts, AI-CashReserve (T-Bill/RWA nightly sweep), USD Spending Card, Stripe-like Merchant API, Payroll, and integrations into an existing Expo React Native mobile app, Express.js backend (Render), and React admin dashboard.

---

## Table of Contents

1. Executive summary
2. System overview & components
3. High-level architecture diagram
4. Services & responsibilities
5. Data model (key tables & columns)
6. API surface (important endpoints & examples)
7. Sequence diagrams (core flows)
8. Integration adapters (Fincra, Card issuer, RWA, Airtime)
9. Security & compliance
10. Reconciliation & ledger model
11. Infrastructure & deployment
12. Observability & SLOs
13. Runbooks & operational workflows
14. Sprint plan & deliverables
15. Folder structure & repo guidance
16. Next steps & artifacts to generate

---

## 1. Executive summary

This package describes a modular microservice architecture built for high reliability and rapid iteration. The core idea: a single canonical off-chain ledger representing USDC-equivalent balances, paired with integration adapters for fiat rails (Fincra), yield/RWA providers, card issuance, and utility bill/airtime providers. The AI-CashReserve is a nightly worker that allocates idle balances to low-risk yield instruments while preserving a configurable liquidity buffer per user.

Key non-functional goals:

* Strong accounting correctness and reconciliation.
* Modular adapters to swap providers with minimal code changes.
* Secure custody & key management.
* Clear separation between merchant/consumer flows.

---

## 2. System overview & components

### A. Client layer

* **Mobile App**: Expo React Native app (user-facing). Screens: Wallet, CashReserve, Airtime & Bills, Virtual Account, Card, Transactions, Settings.
* **Admin Dashboard**: React app for admin/merchant operations (KYC, payouts, webhooks, reconciliation, analytics).

### B. Backend services (suggested microservice split)

1. **API Gateway / Auth** (Express monolith or API gateway routing to microservices)
2. **Auth Service** (JWT, refresh tokens, RBAC)
3. **Ledger Service** (canonical off-chain balances, double-entry model)
4. **Payments Service** (bills, airtime, giftcards, P2P)
5. **CashReserve Service** (AI/heuristic optimizer, nightly sweep worker)
6. **RWA Adapter Service** (provider-specific execution & reconciliation)
7. **Custody & FX Service** (custodian API, conversion, funding)
8. **Card Service** (card issuance, webhooks, holds/settlements)
9. **VA & Payout Service (Fincra adapter)** (create VA, handle webhooks, execute payouts)
10. **Merchant Service** (API key management, invoices, subscriptions)
11. **Payroll Service** (batch processing & payouts)
12. **Reconciliation Service** (daily cron jobs, reports)
13. **Monitoring & Alerts Service** (integrations for logs/metrics)

### C. Data stores

* **Primary DB**: PostgreSQL (hosted on Render or managed DB). Use schema migrations.
* **Event store / Message queue**: Redis streams or Kafka for high-throughput events and idempotency.
* **Cache**: Redis for FX rates, VA lookups, temporary holds.
* **Blob storage**: S3-compatible for receipts, audit exports.

### D. External partners

* Fincra (Virtual Accounts + Payouts)
* Card issuer (Marqeta / Lithic / Stripe Issuing / partner)
* RWA/T-Bill provider(s) (Mountain, Ondo, institutional custodian)
* Airtime/bills aggregator (Reloadly / VTPass / local providers)
* Custodial USDC provider (Circle or institutional custodian)
* Node provider (Alchemy/Ankr) for any on-chain actions

---

## 3. High-level architecture diagram (text)

Mobile App (Expo RN) <--> API Gateway (Express) <--> Auth, Ledger, Payments, CashReserve, VA/Payout, Card, Merchant, Payroll

External: Fincra, RWA Provider, Card Issuer, Airtime Provider, Custodian, FX Desk

Event Bus (Redis/Kafka) for async tasks: webhooks, jobs, reconciliation

DB: PostgreSQL (single canonical DB) + Redis + S3

---

## 4. Services & responsibilities (detailed)

### API Gateway / Auth

* Ingress point for mobile and dashboard.
* Rate limiting, API key validation for merchants, JWT auth.
* Route requests to services (express router) or proxy to microservices.

### Ledger Service

* Implements double-entry accounting.
* Methods: `credit(user_id, currency, amount, meta)`, `debit(...)`, `reserve()`, `unreserve()`.
* Exposes `GET /wallets/:user/balance` and `GET /transactions`.
* Ensures idempotency via idempotency keys.

### Payments Service

* Executes bill/airtime purchases.
* Reserves funds first; on success completes transaction.
* Integrates bills provider adapter and stores `bill_payments`.

### CashReserve Service

* Nightly worker run (Cron or external job runner) at configured UTC time.
* Uses predictor to estimate short-term spend.
* Computes allocation respecting `min_buffer` and `max_alloc_pct`.
* Calls RWA Adapter for buy/sell.
* Tracks `rwa_allocations` and yields; exposes summary endpoints.

### RWA Adapter

* Abstracts provider-specific API.
* Tracks holdings, redemption windows, fees.
* Reports back to reconciliation service.

### Custody & FX

* Manages custodian interactions (on-chain deposits/withdrawals) and FX conversions.
* Maintains liquidity pools or integrates with OTC/AMM.

### Card Service

* Issues virtual cards, manages tokenization.
* Handles auth / capture / settlement webhooks.
* Manages card holds, chargebacks, and reserve requirements.

### VA & Payout (Fincra adapter)

* Create VAs, persist VA mapping to `virtual_accounts` table.
* Webhook handler for incoming transfers.
* Convert incoming fiat to USDC (or credit fiat balance) and credit ledger.
* Payouts: send fiat to bank/mobile via Fincra.

### Merchant & Payroll Services

* API keys, invoices, checkout sessions, subscriptions.
* Payroll handles CSV parsing, validation, and batch payouts.

### Reconciliation

* Daily reconcile: ledger vs custody vs RWA vs Fincra balances.
* Alert on discrepancies beyond threshold.

---

## 5. Data model (key tables & columns)

Primary tables (simplified):

### users

* id (uuid), phone, email, kyc_status, created_at

### wallets

* id, user_id, currency (USDC/NGN/USD), balance, reserved, created_at

### transactions

* id (uuid), wallet_id, type (credit/debit), amount, currency, status, reference, meta(json), created_at

### virtual_accounts

* id, user_id, provider, currency, account_number, external_id, status, created_at

### fiat_deposits

* id, user_id, amount, currency, fx_rate, source (VA reference), created_at

### fiat_payouts

* id, user_id, amount, currency, destination, provider_ref, status, created_at

### bill_payments

* id, user_id, provider, product_code, amount_requested, amount_local, status, external_ref, created_at

### rwa_allocations

* id, user_id, product_id, amount_usd, units, acquired_at, status, expected_yield, redeemed_at

### card_profiles

* id, user_id, external_card_id, last4, brand, status, created_at

### merchant_invoices

* id, merchant_id, amount_usd, settle_to (USDC|FIAT), status, due_at, created_at

### payroll_batches

* id, employer_id, total_amount_usd, status, created_at

### audit_logs

* id, actor_id, action, resource_type, resource_id, details(json), created_at

Notes on modeling:

* Use JSONB for `meta` to capture external provider payloads.
* All monetary amounts stored as integers in cents (avoid floats).

---

## 6. API surface (important endpoints & examples)

Group by service (showing core endpoints only)

### Auth

* `POST /v1/auth/signup` — body: {phone, email}
* `POST /v1/auth/login` — returns JWT

### Wallet / Ledger

* `GET /v1/wallets/:user` — balance summary
* `POST /v1/wallets/:user/transfer` — P2P transfer
* `POST /v1/wallets/:user/reserve` — reserve funds

### Bills

* `GET /v1/bills/providers`
* `POST /v1/bills/purchase` — body: {user_id, provider, product_code, amount_usdc, target}

### Virtual Accounts (Fincra)

* `POST /v1/virtual-accounts/create` — body: {user_id, currency}
* `GET /v1/virtual-accounts/mine`
* `POST /webhooks/fincra` — webhook endpoint

### CashReserve

* `POST /v1/cashreserve/opt-in` — user opts in
* `GET /v1/cashreserve/status` — returns allocations & APY
* `POST /v1/cashreserve/withdraw` — immediate unsweep

### Cards

* `POST /v1/cards/create` — create virtual card
* `POST /webhooks/cards` — card authorization/settlement
* `GET /v1/cards/:user/transactions`

### Merchant

* `POST /v1/merchant/invoices` — create invoice
* `GET /v1/merchant/invoices/:id`
* `POST /v1/merchant/checkout_session`

### Payroll

* `POST /v1/payroll/batch` — upload CSV
* `GET /v1/payroll/batch/:id`

---

## 7. Sequence diagrams (core flows)

### A. VA deposit → credit user

1. User instructs payer to send fiat to user VA
2. Bank -> Fincra -> Fincra webhook -> `POST /webhooks/fincra`
3. Backend validates webhook signature, marks `fiat_deposits` record
4. FX conversion (if needed) → call custody/fx service to convert to USDC
5. Ledger `credit(user, USDC, amount)`
6. Notify user

### B. Nightly CashReserve sweep

1. Cron triggers CashReserve worker
2. Worker fetches eligible users and balances
3. For each user: predict spend, compute target_alloc
4. If amount > threshold: call RWA adapter to buy
5. On success: create `rwa_allocations`, debit ledger, record transaction
6. Next day: reconcile positions with RWA provider

### C. Airtime purchase

1. Mobile app calls `POST /bills/purchase`
2. Payments service reserves amount in ledger
3. Call airtime provider API
4. On success: settle ledger transaction & mark `bill_payments` success
5. On failure: release reservation & notify user

### D. Card spend flow

1. Card auth arrives via webhook
2. Card service places hold in ledger (reserve)
3. On capture: ledger debits user's available balance & mark transaction
4. On chargeback: create disputes workflow & reserve merchant/cushion

---

## 8. Integration adapters — design & examples

Design each adapter with a common interface:

```
interface ProviderAdapter {
  createAccount?(params): Promise<...>
  getBalance?(): Promise<...>
  executeBuy(params): Promise<...>
  executeSell(params): Promise<...>
  parseWebhook(payload): ParsedEvent
}
```

Adapters to build:

* FincraAdapter (VA create, webhook parser, payout)
* AirtimeAdapter (Reloadly / VTPass)
* CardIssuerAdapter (Marqeta / Lithic)
* RWAAdapter (Mountain / Ondo / mock)
* CustodyAdapter (Circle or custodian)

Each adapter should implement retry policies, idempotency and signature verification if available.

---

## 9. Security & compliance

* **Authentication**: JWT + refresh tokens; OAuth2 for merchant API keys.
* **RBAC**: roles (admin, merchant, user, support)
* **Encryption**: TLS in transit; PII & secrets encrypted at rest.
* **Key management**: HSM or AWS KMS for private keys; rotate keys regularly.
* **PCI**: Avoid storing raw card numbers; use tokenization via card issuer.
* **KYC/AML**: Integrate Sumsub/Onfido for identity; sanctions screening (OFAC, EU, UN).
* **Data retention & audit logs**: Retain full audit trail for transactions.
* **Operational controls**: Rate limits, anomaly detection, manual review queues.

---

## 10. Reconciliation & ledger model

* Single canonical ledger (off-chain) keyed by user + currency.
* Implement double-entry transactions: for every debit, credit an internal counter-account (e.g., custody_reserve).
* Reconciliation jobs:

  * Daily custody vs ledger
  * Daily RWA holdings vs `rwa_allocations`
  * Fincra VA balances vs `fiat_deposits`
* Tolerance thresholds: configurable (e.g., 0.1% or $100) produce alerts and hold further payouts until manual review.

---

## 11. Infrastructure & deployment

* **Render** for Express services (stateless), Postgres managed DB (Render Postgres or external like Neon), Redis (managed), and workers (cron jobs or Render background workers).
* **Expo EAS** for mobile builds (dev & prod channels).
* **Vercel** or Render for Admin dashboard static hosting (React).
* **S3** or DigitalOcean Spaces for file storage.
* **CI/CD**: GitHub Actions for lint/test/build; auto-deploy to staging/prod; PR checks.
* **Secrets**: Use Render/Secrets manager or HashiCorp Vault.

Sample deployment topology:

* `api-gateway` (Express) behind HTTPS load balancer
* `service-*` microservices as separate Render services
* `background-worker` service(s) for CashReserve, reconciliation
* `webhook-processor` isolated public endpoint with strict verification

---

## 12. Observability & SLOs

* **Logs**: Structured logs (JSON) to a centralized collector (Datadog or Logflare)
* **Metrics**: Prometheus/Grafana or Datadog — track request latencies, job durations, queue lengths
* **Tracing**: OpenTelemetry for cross-service traces
* **SLO examples**:

  * API availability 99.9%
  * Nightly sweep completion time < 2 hours for all users
  * Reconciliation daily success rate > 99.5%
* **Alerts**: failed webhooks, reconciliation variance > threshold, queue backlogs

---

## 13. Runbooks & operational workflows

* **Webhook failure**: retry logic with incremental backoff; manual replay tool in Admin dashboard
* **Reconciliation discrepancy**: alert on Slack + create incident ticket with pre-populated data and suggested remediation
* **RWA redemption delay**: notify affected users; pause further allocations; escalate to product/legal
* **Card disputes**: hold merchant funds, begin investigations, report to card issuer

---

## 14. Sprint plan & deliverables (8 sprints, 2 weeks each recommended)

**Sprint 0**: Architecture setup, infra, DB, auth, deploy pipeline
**Sprint 1**: Ledger service, wallets, basic P2P, transactions table
**Sprint 2**: Fincra VA integration (create VA, webhook flow, credit to ledger)
**Sprint 3**: Airtime & Bills integration + mobile screens
**Sprint 4**: CashReserve core worker (predictor stub + policy engine + mock RWA adapter)
**Sprint 5**: Card service (virtual card pilot) + webhooks
**Sprint 6**: Merchant API (invoices, checkout) + subscriptions
**Sprint 7**: Payroll & batch payouts + reconciliation
**Sprint 8**: Hardening, tests, observability, compliance docs

Deliverables per sprint: API docs, unit & integration tests, admin UI pages, runbooks, and deployable artifacts.

---

## 15. Folder structure & repo guidance

Monorepo recommended (TurboRepo / Nx) or multi-repo depending on team preference.

Sample monorepo layout:

```
/monorepo
  /apps
    /mobile-expo
    /admin-dashboard
    /api-gateway
  /packages
    /services
      /ledger-service
      /payments-service
      /cashreserve-service
      /va-payout-service
      /card-service
      /merchant-service
    /libs
      /db (prisma models)
      /auth
      /ui (shared components for admin)
      /adapters (fincra, rwa, airtime, card)
  /infra
    /terraform
    /render-templates
    /k8s (optional)
  /docs
    openapi.yaml
    architecture.md
```

---

## 16. Next steps & artifacts to generate

I can produce the following artifacts on request:

* OpenAPI spec for v1 endpoints
* Prisma schema & SQL migrations for all tables
* Sequence diagrams (Mermaid) for each flow
* Detailed CashReserve algorithm pseudocode + starter predictor (Python/JS)
* Example Fincra adapter implementation (Node/TypeScript)
* Example webhook handler + reconciliation script
* Admin dashboard wireframes (Figma-like text)
* CI/CD GitHub Actions templates

---

## Appendix: Non-goals & constraints

* This package assumes custodial wallet model (not non-custodial). If you require non-custodial, the ledger and UX will change significantly.
* Legal, tax and licensing are country-specific; consult local counsel for e-money, FX, and card issuing licenses.

---

*End of document.*
