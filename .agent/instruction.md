“You are building new features for a FinTech mobile app built with Expo React Native, an Express.js backend deployed on Render, and a React Web Admin Dashboard. Implement the following upgrades across the entire stack with full architecture, API routes, DB schema updates, flows, and UI/UX steps. Integrate everything cleanly into the existing features (send/receive USDC by email, giftcards, invoicing, tipping).

1. Airtime & Bills Payments (Mobile + Backend + Dashboard)
Requirements

Integrate a 3rd-party aggregator (e.g., Reloadly, Hubtel, AirtimePay, or VTPass).

Support Airtime, Data, Electricity, TV, Internet.

Payments deducted from user’s USDC balance.

Real-time FX conversion (USDC → local currency) using backend rate provider.

Transaction receipt stored in DB.

Backend

POST /bills/purchase

GET /bills/providers

USD → NGN rate service

Webhook handler for success/failure

Update user balance

Store bill payment log

Mobile App

New “Airtime & Bills” screen

Provider selection → Enter account → Confirm → Execute

Success receipt modal + share option

Web Dashboard

View all bill transactions

Filters by user, provider, date

Refund tool

Error logs

2. AI-Driven CashReserve (Auto USDC Sweep → T-Bill/RWA Yield)
Logic

Automatically sweep user idle balance every midnight.

Integrate an RWA/T-Bill provider (e.g., Mountain Protocol, Ondo USDY, Superstate, Backed).

AI allocation engine (basic rules first — crypto-friendly heuristics).

On withdrawal or spending, auto-unsweep required balance.

Backend

Create cash_reserve_positions table

Cron worker on Render or external job runner

Routes:

POST /cashreserve/opt-in

GET /cashreserve/summary

POST /cashreserve/withdraw

AI strategy module (JSON rules-based to start)

Mobile App

New “CashReserve” tab

Toggle ON/OFF

Show:

invested balance

APY

earnings

history

Web Dashboard

User positions overview

Yield provider dashboard

Risk status & alerts

3. Global USD Spending Card (USDC → Visa/Mastercard)
Requirements

Integrate a card issuer API (e.g., Lithic, Union54, Stables, or Falcon).

Virtual + physical card support.

USDC → USD auto-conversion handled on backend.

Spending notifications in app.

Backend

POST /card/create

GET /card/details

GET /card/transactions

Card funding route

Spending webhook handler

Mobile App

UI screens for:

Card creation

Card number reveal (secure PIN lock)

Freeze/unfreeze

Spend analytics

Top-up

Push notifications for card spend

Web Dashboard

Admin view:

card issuance

KYC status

fraud monitoring

transaction logs

4. Stripe-Style Merchant API (Invoices, Subscriptions, Payouts)
Requirements

Merchants get:

API keys

webhooks

Stablecoin checkout links

Subscription engine

Payouts (USDC or local bank)

Backend

Merchant + API Keys modules

OAuth-like merchant onboarding

Routes:

POST /merchant/invoice/create

POST /merchant/subscription/create

POST /merchant/payouts/initiate

POST /merchant/webhook

Settlement engine (USDC wallet or local fiat via Fincra)

Mobile App

Payout notifications

Merchant dashboard for power users

Easy invoice creation & tracking

Web Dashboard

Full merchant dashboard:

Transactions

Payout queue

Subscription plans

Settlement status

API key generation panel

5. Virtual Accounts via Fincra (Account Numbers Linked to USDC Balance)
Requirements

Each user gets a USD/NGN virtual account number.

Incoming bank transfers → auto-convert to USDC.

Outgoing transfers → USDC → fiat (Fincra payout).

Backend

Integrate Fincra Virtual Accounts API

POST /virtual-account/create

GET /virtual-account/details

Webhook for incoming transfers

Auto credit user USDC

Reconciliation logic

Mobile App

“Your Virtual Account” screen

Show account #, bank name, status

Transfer receipts

Web Dashboard

Admin monitor: incoming transfers, reconciliation, suspicious activity

6. Admin Dashboard (React) Enhancements

Build pages for:

Users list + KYC status

Transactions (USDC, RWA, card, bills, payouts)

Merchant management

Webhooks logs

Risk & fraud monitoring

Yield provider settings

Manual credit/debit tool (with audit logs)

React stack:

React + Vite

Shadcn UI

React Query

Protected routes

JWT Admin Auth

7. Common Architecture & System Upgrades
Backend Tech

Express.js

Prisma or Mongoose ORM

PostgreSQL on Render

Redis for rate caching + queue

Cron jobs for nightly sweep

Versioned API (/v1)

JWT + refresh tokens

Global error handler

Full audit logging

Mobile App Tech

Expo SDK 51+

React Query

Zustand or Recoil for state

Biometrics for card reveal

Sentry + error boundary

Admin Dashboard Tech

React + Vite

Shadcn UI

React Query

Protected routes

Charts (Recharts)

8. Deliverables Expected

Complete API design in OpenAPI

Updated DB schema

File structure for mobile + backend + dashboard

Example code blocks for each route

Payment flows (sequence diagrams)

UI mockups (text-based)

Test plan

Deployment plan (Render + Vercel + Expo EAS)

Implement all features end-to-end with security, FX handling, USDC accounting logic, role-based access, and proper abstractions. Build production-grade UI and APIs.”