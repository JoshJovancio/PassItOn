# PassItOn — Project Overview & Architecture

> **Live Application:** [https://pass-it-on-deploy.vercel.app/](https://pass-it-on-deploy.vercel.app/)  
> **Source Code (GitHub):** [https://github.com/JoshJovancio/PassItOn](https://github.com/JoshJovancio/PassItOn)  
> **User Manual:** [PassItOn Website User Manual (`USER_MANUAL.md`)](./USER_MANUAL.md)

**PassItOn** is a local peer-to-peer neighbourhood exchange web application for **buying/selling, renting, exchanging (bartering), and giving away everyday items** with people nearby.

Built around **privacy-first geospatial discovery** (1–25 km Haversine proximity filtering that exposes only an approximate neighbourhood name and distance—never raw coordinates or street addresses) and a **private real-time WebSocket Transaction Room**, PassItOn guides neighbours safely from initial item request to confirmed in-person handoff.

---

## Table of Contents

1. [Submission Package & Quick Links](#1-submission-package--quick-links)
2. [Team Members](#2-team-members)
3. [Project Summary & Core Capabilities](#3-project-summary--core-capabilities)
4. [Quick Start & Demo Accounts](#4-quick-start--demo-accounts)
5. [System Architecture](#5-system-architecture)
6. [Technology Stack & Layers](#6-technology-stack--layers)
7. [Repository Structure](#7-repository-structure)
8. [Full Documentation on GitHub](#8-full-documentation-on-github)

---

## 1. Submission Package & Quick Links

This submission includes three standalone deliverables:
1. **Project Overview & Architecture (`PROJECT_OVERVIEW.md`)** — This document.
2. **Website User Manual ([`USER_MANUAL.md`](./USER_MANUAL.md))** — Complete step-by-step guide for Guests, Members, Operators, and Administrators.
3. **Product Walkthrough Video (`passiton-walkthrough.mp4`)** — 80-second guided demo showing proximity search, bartering, listing creation, and the private Transaction Room.

| Resource | Destination |
| :--- | :--- |
| **Live Website (Production)** | [Open PassItOn on Vercel](https://pass-it-on-deploy.vercel.app/) (`https://pass-it-on-deploy.vercel.app/`) |
| **GitHub Repository** | [JoshJovancio/PassItOn](https://github.com/JoshJovancio/PassItOn) (`https://github.com/JoshJovancio/PassItOn`) |
| **Website User Manual** | [Open User Manual (`USER_MANUAL.md`)](./USER_MANUAL.md) |
| **API & WebSocket Contract** | [View Backend API Contract on GitHub](https://github.com/JoshJovancio/PassItOn/blob/main/docs/contract/backend-api-contract.md) |
| **Database ERD** | [View Database ERD (`ERD.dbml`) on GitHub](https://github.com/JoshJovancio/PassItOn/blob/main/docs/database/ERD.dbml) · [View ERD Diagram (`PassItOn.png`)](https://github.com/JoshJovancio/PassItOn/blob/main/docs/database/PassItOn.png) |
| **Frontend Implementation Summary** | [View Frontend Summary on GitHub](https://github.com/JoshJovancio/PassItOn/blob/main/docs/FRONTEND_IMPLEMENTATION.md) |
| **Backend Verification Record** | [View Backend Verification on GitHub](https://github.com/JoshJovancio/PassItOn/blob/main/docs/BACKEND_VERIFICATION.md) |

---

## 2. Team Members

| Name | Student ID (NIM) | Role | Key Contributions |
| :--- | :--- | :--- | :--- |
| **Christania Putri Rachmadewi** | `24/532874/TK/59023` | Frontend + UI | Visual design system (Tailwind CSS v4 tokens, `DM Serif Display` + `DM Sans`), Next.js 16 App Router architecture across all 16 routes, reusable UI & domain component library, responsive mobile layouts, WCAG AA accessibility, and live REST + WebSocket integration |
| **Josh Jovancio** | `24/536680/TK/59554` | Backend Engineer + Database | Express 5 REST API (`/api/v1`), PostgreSQL (Neon) + Prisma 7 modular schema design, JWT/HTTP-only cookie + 6-digit email OTP auth, Haversine proximity filtering & geocoding integration, real-time `ws` Transaction Room & 48-hour auto-completion worker, Cloudflare R2 media pipeline, and Operator/Admin moderation & audit pipelines |

---

## 3. Project Summary & Core Capabilities

1. **Four Local Exchange Modes (`SALE`, `RENT`, `EXCHANGE`, `FREE`)**
   - Supports cash-on-meetup sales, daily rentals with maximum rental duration, cash-free item bartering (automatically reserving the offered item while pending), and free community giveaways.
   - Strictly scoped to **local in-person handoffs** (no online payments, escrow, or nationwide shipping).
2. **Privacy-First Proximity Discovery**
   - Members calibrate browser GPS in `/dashboard/profile` and set a **1–25 km search radius** (with an optional **Expand Radius** toggle on `/browse`).
   - Backend Haversine filtering and sorting compute distances without ever exposing raw `latitude`/`longitude` publicly—only the resolved approximate neighbourhood name (for example, *Sariharjo, Sleman Regency*) and distance (`km`) are displayed.
3. **Private Real-Time Transaction Room & State Machine**
   - Accepted offers unlock an isolated room (`/transactions/[id]`) accessible only to the item owner and requester.
   - Enforces a strict lifecycle (`REQUESTED` → `ACCEPTED` → `IN_MEETING` → `COMPLETION_PENDING` → `COMPLETED`, plus `REJECTED`, `CANCELLED`, and `DISPUTED`), with live WebSocket chat, delivery/read receipts, locked public meetup scheduling, dual handoff confirmation, a 48-hour auto-completion background worker, permanent read-only archival once closed, and immutable `TransactionAuditLog` entries.
4. **Trust, Safety & Role-Based Administration**
   - 6-digit email OTP verification gates posting listings, submitting transaction requests, and filing incident reports.
   - Role-based access control separates **Guests**, **Members (`MEMBER`)**, **Operators (`OPERATOR` — Moderation Desk)**, and **Administrators (`ADMIN` — Platform Operations, `5xx` Error Logs, User Role/Status Management, and Category Taxonomy)**.

---

## 4. Quick Start & Demo Accounts

Open the live web app at **[https://pass-it-on-deploy.vercel.app/](https://pass-it-on-deploy.vercel.app/)** and sign in at **[`/login`](https://pass-it-on-deploy.vercel.app/login)** using any pre-seeded demo account below (full instructions are in [`USER_MANUAL.md`](./USER_MANUAL.md)):

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Verified Member** | `member@gmail.com` | `Password123` | Browse, post listings, propose swaps/requests, real-time Transaction Room |
| **Operator** | `operator@gmail.com` | `Password123` | All Member actions + Moderation Desk at `/admin` |
| **Administrator** | `admin@gmail.com` | `Password123` | Full Platform Operations, `5xx` Error Logs, User Roles, and Category Taxonomy at `/admin` |

---

## 5. System Architecture

### Visual Diagram (Mermaid)

```mermaid
flowchart LR
    User["Member / Operator / Admin<br/>(Web Browser)"]

    subgraph Frontend["Frontend (Vercel)"]
        Next["Next.js 16.5 App Router<br/>React 19 · TypeScript · Tailwind v4"]
        ApiClient["Centralized API Client<br/>(Cookie + Bearer Fallback)"]
        WsClient["TransactionRoomSocket<br/>(Auto-Reconnect WS Client)"]
        Next --> ApiClient
        Next --> WsClient
    end

    subgraph Backend["Backend (Node.js · Express 5)"]
        Rest["REST API (/api/v1)<br/>9 Domain Modules + Zod + Multer"]
        WsServer["WebSocket Server<br/>(/ws/transaction-room/:id)"]
        Worker["Background Worker<br/>(48h Auto-Complete Job)"]
        Prisma["Prisma 7 ORM<br/>(@prisma/adapter-pg)"]
        Rest --> Prisma
        WsServer --> Prisma
        Worker --> Prisma
    end

    subgraph Data["Database & External Services"]
        DB[("PostgreSQL (Neon)<br/>Relational Schema + Audit Logs")]
        R2[("Cloudflare R2<br/>Listing Photo Storage")]
        Geo["Google Maps Geocoding<br/>(+ OSM Nominatim Fallback)"]
        Mail["Resend / SMTP<br/>6-Digit OTP Email Delivery"]
    end

    User -->|"HTTPS"| Next
    ApiClient -->|"REST / JSON / Multipart"| Rest
    WsClient <-->|"WSS Real-Time Events"| WsServer
    Prisma --> DB
    Rest --> R2
    Rest --> Geo
    Rest --> Mail
```

### Accessible Text Description of Data Flow

For plain-text Markdown viewers or screen readers that do not render Mermaid diagrams, the request flow works as follows:

1. **Browser → Frontend (Vercel):** Users access the Next.js 16.5 App Router web application over HTTPS at `https://pass-it-on-deploy.vercel.app/`.
2. **Frontend → Backend REST API (`/api/v1`):** All HTTP requests flow through a centralized TypeScript API client (`frontend/lib/api/client.ts`) using HTTP-only cookies (`passiton_token`) with an in-memory Bearer fallback. Express 5 routes validate inputs with Zod across 9 domain modules (`auth`, `users`, `categories`, `listings`, `transactions`, `chat`, `notifications`, `moderation`, `admin`).
3. **Frontend ↔ Backend WebSocket (`/ws/transaction-room/:id`):** Active Transaction Rooms maintain an authenticated, auto-reconnecting WebSocket connection (`ws`) for real-time messaging, read receipts, and permanent read-only room locking upon completion or cancellation.
4. **Backend → Persistence & External Services:** Prisma 7 (`@prisma/adapter-pg`) persists all relational data and immutable audit logs to **PostgreSQL (Neon)**. Listing photos (1–5 images, max 5 MB) are uploaded to **Cloudflare R2**, browser GPS coordinates are reverse-geocoded into approximate neighbourhood names via **Google Maps Geocoding** (with **OpenStreetMap Nominatim** fallback), 6-digit OTP emails are delivered via **Resend / SMTP**, and a background worker automatically finalizes uncontested `COMPLETION_PENDING` transactions after 48 hours.

---

## 6. Technology Stack & Layers

| Layer | Technology | Responsibilities |
| :--- | :--- | :--- |
| **Client & Presentation (`frontend/`)** | Next.js 16.5 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Zod, Lucide Icons | 16 App Router pages, semantic design tokens, `RouteGuard` (auth, OTP, RBAC), client caching (`useAsyncData`), Zod validation, WCAG AA accessible UI primitives & domain widgets |
| **API & Real-Time Engine (`backend/`)** | Node.js (ESM), Express 5, `ws`, Zod, Multer, Bcrypt, JWT | 9 REST modules, dual HTTP-only cookie + Bearer auth, Haversine proximity queries, WebSocket room hub, and 48-hour auto-complete scheduler |
| **Persistence (`backend/prisma/`)** | PostgreSQL (Neon), Prisma 7 (`@prisma/adapter-pg`) | Modular relational schemas for users, OTPs, categories, listings & images, transactions, chat messages, notifications, incident reports, and immutable audit/error logs |
| **External Integrations** | Cloudflare R2, Google Maps Geocoding + Nominatim, Resend / SMTP | S3-compatible listing photo storage, reverse-geocoded approximate neighbourhood labels, and 6-digit OTP email delivery |

---

## 7. Repository Structure

```text
PassItOn/
├── frontend/                 # Next.js 16.5 web application (deployed on Vercel)
│   ├── app/                  # 16 App Router routes & layouts
│   ├── components/           # Layout shell, RouteGuard, UI primitives, domain widgets
│   ├── modules/              # Feature views (auth, beranda, catalog, listings, dashboard, transactions, moderation, admin)
│   ├── lib/                  # Typed API client, Zod validators, formatters, WebSocket manager
│   └── hooks/                # Async caching, categories, and Transaction Room hooks
├── backend/                  # Express 5 REST + WebSocket server
│   ├── prisma/               # Modular Prisma schemas, migrations, seed scripts
│   ├── src/                  # 9 domain modules, middlewares, services, background workers
│   └── tests/                # Jest unit & integration test suites
├── docs/                     # Project overview, user manual, API contract, ERD, verification docs
└── demo/                     # Remotion product promo & walkthrough video project
```

---

## 8. Full Documentation on GitHub

All technical specifications and verification artifacts are publicly accessible in the repository:
- **User Manual (included in this submission):** [`USER_MANUAL.md`](./USER_MANUAL.md)
- **Repository README & Local Setup Guide:** [README.md on GitHub](https://github.com/JoshJovancio/PassItOn/blob/main/README.md)
- **REST & WebSocket API Contract:** [backend-api-contract.md on GitHub](https://github.com/JoshJovancio/PassItOn/blob/main/docs/contract/backend-api-contract.md)
- **Entity-Relationship Diagram:** [ERD.dbml on GitHub](https://github.com/JoshJovancio/PassItOn/blob/main/docs/database/ERD.dbml) · [ERD Image (`PassItOn.png`)](https://github.com/JoshJovancio/PassItOn/blob/main/docs/database/PassItOn.png)
- **Frontend Implementation Summary:** [FRONTEND_IMPLEMENTATION.md on GitHub](https://github.com/JoshJovancio/PassItOn/blob/main/docs/FRONTEND_IMPLEMENTATION.md)
- **Backend Verification Record:** [BACKEND_VERIFICATION.md on GitHub](https://github.com/JoshJovancio/PassItOn/blob/main/docs/BACKEND_VERIFICATION.md)
