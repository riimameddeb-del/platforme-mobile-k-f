# Design Document — Ko-Fi Creator Platform

## Overview

The Ko-Fi Creator Platform is a full-stack creator monetization application that enables creators to receive donations, sell products, manage subscriptions, publish content, and handle commissions. It targets iOS, Android, and web from a single React Native + Expo codebase, backed by a Node.js/Express REST API, PostgreSQL 16, Redis, RabbitMQ, and AWS S3.

Four actor types interact with the system:
- **Visitor** — unauthenticated browser/app user
- **Supporter** — authenticated user who donates, subscribes, or purchases
- **Creator** — authenticated user who publishes content and receives payments
- **Admin** — platform operator with moderation and management privileges

The system is deployed as a Docker Compose stack (nginx, frontend, backend, postgres, redis, rabbitmq, worker) with a GitHub Actions CI/CD pipeline and EAS Build for native app distribution.

---

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Clients
        A[iOS / Android\nExpo Go / EAS Build]
        B[Web Browser\nExpo Web / PWA]
    end

    subgraph Nginx["Nginx Reverse Proxy (TLS 1.3)"]
        N[nginx:443]
    end

    subgraph Frontend["Frontend Service (Expo SDK 51)"]
        F[React Native + Expo Router v3\nNativeWind v4]
    end

    subgraph Backend["Backend Service (Node.js / Express)"]
        API[REST API :3000]
        WS[Socket.io Server]
    end

    subgraph Workers["Worker Service (RabbitMQ Consumer)"]
        W[Notification Worker\nScheduled Jobs]
    end

    subgraph Data
        PG[(PostgreSQL 16)]
        RD[(Redis 7)]
        MQ[(RabbitMQ)]
        S3[(AWS S3)]
    end

    subgraph External
        STR[Stripe API]
        PP[PayPal API]
        SG[SendGrid]
        GH[GitHub OAuth2]
        GO[Google OAuth2]
        SI[Stripe Identity KYC]
    end

    A --> N
    B --> N
    N --> F
    N --> API
    N --> WS
    API --> PG
    API --> RD
    API --> MQ
    API --> S3
    API --> STR
    API --> PP
    API --> SG
    API --> SI
    API --> GO
    API --> GH
    W --> MQ
    W --> SG
    W --> PG
    WS --> RD
    WS --> PG
```

### Request Flow

```mermaid
sequenceDiagram
    participant C as Client (Native/Web)
    participant N as Nginx
    participant B as Backend API
    participant R as Redis
    participant P as PostgreSQL
    participant Q as RabbitMQ
    participant W as Worker

    C->>N: HTTPS Request + JWT
    N->>B: Proxy (strip TLS)
    B->>B: JWT validation + RBAC
    B->>R: Cache lookup
    alt Cache hit
        R-->>B: Cached data
    else Cache miss
        B->>P: DB query
        P-->>B: Result
        B->>R: Populate cache (TTL)
    end
    B-->>C: JSON Response
    B->>Q: Enqueue notification job
    Q->>W: Deliver message
    W->>P: Persist notification
    W->>C: Push / Email
```

### Monorepo Structure

```
/
├── frontend/          # Expo SDK 51 app (iOS, Android, Web)
│   ├── app/           # Expo Router v3 file-based routes
│   │   ├── (tabs)/
│   │   │   ├── index.tsx              # Landing / Home
│   │   │   ├── explore.tsx            # Search creators
│   │   │   ├── dashboard/
│   │   │   │   ├── index.tsx          # Creator dashboard (Socket.io)
│   │   │   │   ├── posts.tsx
│   │   │   │   ├── shop.tsx
│   │   │   │   ├── commissions.tsx    # Kanban board
│   │   │   │   ├── stats.tsx
│   │   │   │   └── settings.tsx
│   │   │   ├── supporter/
│   │   │   │   ├── subscriptions.tsx
│   │   │   │   └── orders.tsx
│   │   ├── (auth)/
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   └── [slug]/
│   │       ├── index.tsx              # Creator public profile
│   │       └── shop.tsx               # Creator shop
│   ├── components/
│   ├── hooks/
│   ├── lib/           # API client, socket client, i18n, storage
│   └── assets/
├── backend/           # Node.js / Express REST API
│   ├── src/
│   │   ├── modules/   # Feature modules (auth, creator, donations, …)
│   │   ├── middleware/ # JWT, RBAC, rate-limit, validation, upload
│   │   ├── models/    # Sequelize models
│   │   ├── migrations/
│   │   ├── seeders/
│   │   └── config/
│   └── tests/
├── worker/            # RabbitMQ consumer
│   └── src/
│       ├── consumers/ # Notification, cleanup, scheduler
│       └── services/  # SendGrid, push, Expo push
├── docker-compose.yml
├── .env.example
└── .github/workflows/ci.yml
```

### Backend Module Structure

Each of the 11 backend modules follows the same internal layout:

```
modules/{name}/
├── {name}.routes.ts      # Express Router + middleware chain
├── {name}.controller.ts  # Request/response handling
├── {name}.service.ts     # Business logic
├── {name}.schema.ts      # Zod validation schemas
└── {name}.types.ts       # TypeScript interfaces
```

---

## Components and Interfaces

### Frontend Components

#### Authentication Layer
- `AuthProvider` — React context wrapping the app; manages JWT, refresh token, and user state
- `useAuth()` hook — exposes `login`, `logout`, `refreshToken`, `user`, `isAuthenticated`
- `TokenStorage` — platform abstraction: `expo-secure-store` on native, `HttpOnly cookie` on web
- `OAuthButton` — wraps `expo-auth-session` for Google/GitHub OAuth2 on both platforms

#### Navigation (Expo Router v3)
- Tab navigator: `(tabs)` group — Home, Explore, Dashboard, Supporter sections
- Stack navigator: `[slug]` dynamic routes for creator profiles
- Auth guard: `useSegments()` + `useRouter()` redirect pattern for protected routes
- Deep linking: configured in `app.json` for both native and web

#### Platform Abstractions
- `FilePicker` — `.native.tsx` uses `expo-image-picker` / `expo-document-picker`; `.web.tsx` uses `<input type="file">`
- `PaymentSheet` — `.native.tsx` uses `@stripe/stripe-react-native`; `.web.tsx` uses `@stripe/stripe-js` + Stripe Elements
- `PushRegistration` — `.native.tsx` registers Expo push token; `.web.tsx` registers VAPID subscription
- `SecureStorage` — `.native.tsx` wraps `expo-secure-store`; `.web.tsx` wraps `js-cookie` for HttpOnly cookie management

#### Real-Time Dashboard
- `SocketProvider` — manages `socket.io-client` connection lifecycle, JWT auth handshake
- `useDashboardStats()` — subscribes to Socket.io events, merges with REST-fetched initial state
- `DonationChart` — 30-day rolling chart updated via Socket.io events

#### i18n
- `I18nProvider` — wraps `expo-localization` + `i18n-js`; detects locale, applies RTL via `I18nManager.forceRTL`
- `useTranslation()` hook — returns `t(key)` function with English fallback
- Locale persistence: `expo-async-storage` on native, cookie on web

### Backend API Interfaces

#### REST API Base URL: `/api/v1`

| Module | Prefix | Key Endpoints |
|--------|--------|---------------|
| Auth | `/auth` | `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `GET /oauth/:provider` |
| Creator Profiles | `/creators` | `GET /:slug`, `PUT /me/profile`, `POST /me/avatar`, `POST /me/banner` |
| Donations | `/donations` | `POST /intent`, `POST /webhook/stripe`, `POST /webhook/paypal` |
| Shop | `/products` | `CRUD /`, `GET /:id/download` |
| Orders | `/orders` | `GET /me`, `GET /:id` |
| Subscriptions | `/subscriptions` | `POST /`, `DELETE /:id`, `POST /webhook/stripe` |
| Commissions | `/commissions` | `CRUD /`, `PATCH /:id/status`, `POST /:id/messages` |
| Posts | `/posts` | `CRUD /`, `GET /:id/content` |
| Dashboard | `/dashboard` | `GET /stats`, `GET /earnings` |
| Notifications | `/notifications` | `GET /`, `PATCH /read-all`, `PUT /preferences` |
| Withdrawals | `/withdrawals` | `POST /`, `GET /me` |
| KYC | `/kyc` | `POST /initiate`, `POST /webhook/stripe-identity` |
| Admin | `/admin` | `GET /users`, `PATCH /users/:id`, `GET /withdrawals`, `PATCH /withdrawals/:id`, `GET /stats`, `GET /export/transactions` |
| Files | `/files` | `POST /upload`, `GET /signed-url/:key` |
| Health | `/health` | `GET /` |

#### Socket.io Events

| Event (Server → Client) | Payload | Trigger |
|--------------------------|---------|---------|
| `dashboard:donation` | `{ amount, currency, supporterName, createdAt }` | New donation confirmed |
| `dashboard:subscription` | `{ tierId, tierName, supporterName, createdAt }` | New subscription started |
| `dashboard:order` | `{ productTitle, amount, createdAt }` | New order placed |
| `dashboard:stats` | `{ todayEarnings, monthEarnings, allTimeEarnings, activeSubscribers, visitorCount }` | Stats cache refresh |
| `dashboard:visitor` | `{ count }` | Visitor count change |

#### RabbitMQ Queues

| Queue | Producer | Consumer | Purpose |
|-------|----------|----------|---------|
| `notifications` | Backend API | Worker | Email + push delivery |
| `post.published` | Backend API | Worker | Subscriber notification on new post |
| `cleanup.notifications` | Worker (cron) | Worker | Delete notifications > 90 days |
| `post.scheduled` | Worker (cron) | Worker | Publish scheduled posts |

### Middleware Chain (Backend)

```
Request
  → Nginx (TLS termination, CORS preflight)
  → Express (body-parser, helmet, cors)
  → rateLimiter (express-rate-limit + Redis store)
  → authenticate (JWT verification)
  → authorize(roles[]) (RBAC)
  → validate(zodSchema) (Zod body/query/params)
  → controller
  → errorHandler (global)
```

---

## Data Models

### Entity Relationship Diagram

```mermaid
erDiagram
    User {
        uuid id PK
        string email UK
        string passwordHash
        enum role "supporter|creator|admin"
        boolean emailVerified
        string verificationToken
        timestamp verificationExpiry
        string oauthProvider
        string oauthId
        string locale "fr|en|ar"
        boolean notifEmail
        boolean notifPush
        timestamp createdAt
        timestamp updatedAt
    }

    CreatorProfile {
        uuid id PK
        uuid userId FK
        string slug UK
        string displayName
        text bio
        string avatarS3Key
        string bannerS3Key
        jsonb socialLinks
        boolean isPrivate
        boolean commissionsEnabled
        string currency "EUR|USD|GBP"
        string thankYouMessage
        timestamp createdAt
        timestamp updatedAt
    }

    Post {
        uuid id PK
        uuid creatorId FK
        string title
        text body
        jsonb mediaS3Keys
        enum visibility "public|supporters_only|tier"
        uuid requiredTierId FK
        enum status "draft|scheduled|published"
        timestamp scheduledAt
        timestamp publishedAt
        timestamp createdAt
        timestamp updatedAt
    }

    Donation {
        uuid id PK
        uuid supporterId FK
        uuid creatorId FK
        uuid transactionId FK
        decimal amount
        string currency
        string stripePaymentIntentId UK
        string paypalOrderId UK
        enum provider "stripe|paypal"
        timestamp createdAt
    }

    Product {
        uuid id PK
        uuid creatorId FK
        string title
        text description
        decimal price
        string currency
        enum type "digital|physical"
        jsonb fileS3Keys
        integer stock
        boolean available
        string discountCode
        decimal discountValue
        enum discountType "fixed|percentage"
        timestamp createdAt
        timestamp updatedAt
    }

    Order {
        uuid id PK
        uuid supporterId FK
        uuid productId FK
        uuid transactionId FK
        decimal amount
        string currency
        timestamp createdAt
    }

    SubscriptionTier {
        uuid id PK
        uuid creatorId FK
        string name
        text description
        decimal monthlyPrice
        string currency
        jsonb benefits
        string stripePriceId UK
        integer sortOrder
        timestamp createdAt
        timestamp updatedAt
    }

    Subscription {
        uuid id PK
        uuid supporterId FK
        uuid tierId FK
        string stripeSubscriptionId UK
        enum status "active|past_due|cancelled|expired"
        timestamp currentPeriodEnd
        timestamp cancelledAt
        timestamp createdAt
        timestamp updatedAt
    }

    Commission {
        uuid id PK
        uuid supporterId FK
        uuid creatorId FK
        uuid transactionId FK
        text description
        decimal price
        string currency
        enum status "pending|accepted|in_progress|delivered|completed|rejected"
        boolean paymentRequired
        string stripePaymentIntentId
        timestamp createdAt
        timestamp updatedAt
    }

    CommissionMessage {
        uuid id PK
        uuid commissionId FK
        uuid senderId FK
        text content
        timestamp createdAt
    }

    Notification {
        uuid id PK
        uuid userId FK
        enum type "donation|subscription|order|commission|post|payment_failure"
        string title
        text body
        boolean read
        jsonb metadata
        timestamp createdAt
        timestamp expiresAt
    }

    Transaction {
        uuid id PK
        uuid userId FK
        enum type "donation|order|subscription|commission|withdrawal"
        decimal amount
        decimal platformFee
        string currency
        string stripeEventId UK
        enum status "pending|completed|failed|refunded"
        timestamp createdAt
    }

    Withdrawal {
        uuid id PK
        uuid creatorId FK
        uuid transactionId FK
        decimal amount
        decimal platformFee
        string currency
        string iban
        enum status "pending|approved|processing|completed|rejected"
        string stripePayoutId
        timestamp createdAt
        timestamp updatedAt
    }

    FinancingGoal {
        uuid id PK
        uuid creatorId FK
        string title
        text description
        decimal targetAmount
        decimal currentAmount
        string currency
        boolean active
        timestamp deadline
        timestamp createdAt
        timestamp updatedAt
    }

    KYCVerification {
        uuid id PK
        uuid creatorId FK
        string stripeVerificationSessionId UK
        enum status "pending|approved|rejected"
        string rejectionReason
        timestamp verifiedAt
        timestamp createdAt
        timestamp updatedAt
    }

    PushSubscription {
        uuid id PK
        uuid userId FK
        enum platform "native|web"
        string token
        jsonb vapidSubscription
        timestamp createdAt
        timestamp updatedAt
    }

    User ||--o| CreatorProfile : "has"
    User ||--o{ Donation : "makes"
    User ||--o{ Order : "places"
    User ||--o{ Subscription : "holds"
    User ||--o{ Commission : "requests"
    User ||--o{ Notification : "receives"
    User ||--o{ Transaction : "owns"
    User ||--o{ PushSubscription : "registers"
    CreatorProfile ||--o{ Post : "publishes"
    CreatorProfile ||--o{ Product : "lists"
    CreatorProfile ||--o{ SubscriptionTier : "defines"
    CreatorProfile ||--o{ Donation : "receives"
    CreatorProfile ||--o{ Commission : "handles"
    CreatorProfile ||--o{ FinancingGoal : "sets"
    CreatorProfile ||--o| KYCVerification : "has"
    SubscriptionTier ||--o{ Subscription : "has"
    SubscriptionTier ||--o{ Post : "gates"
    Product ||--o{ Order : "fulfills"
    Commission ||--o{ CommissionMessage : "contains"
    Transaction ||--o| Donation : "records"
    Transaction ||--o| Order : "records"
    Transaction ||--o| Subscription : "records"
    Transaction ||--o| Commission : "records"
    Transaction ||--o| Withdrawal : "records"
```

### Sequelize Model Notes

- All primary keys are UUIDs (`DataTypes.UUID`, `defaultValue: DataTypes.UUIDV4`)
- `createdAt` / `updatedAt` managed by Sequelize `timestamps: true`
- Soft deletes via `paranoid: true` on `User`, `Post`, `Product` (RGPD compliance — hard delete on account deletion)
- `Transaction.stripeEventId` has a unique index for idempotency
- `Donation.stripePaymentIntentId` and `Donation.paypalOrderId` have unique partial indexes
- `SubscriptionTier` limited to 5 per creator enforced at service layer
- `Notification.expiresAt` indexed for the 90-day cleanup job
- `jsonb` columns (`socialLinks`, `benefits`, `mediaS3Keys`, `fileS3Keys`, `metadata`, `vapidSubscription`) use PostgreSQL JSONB for efficient querying

### Redis Key Schema

| Key Pattern | TTL | Purpose |
|-------------|-----|---------|
| `dashboard:stats:{creatorId}` | 60s | Cached aggregate dashboard stats |
| `ratelimit:login:{ip}` | 900s | Login rate limit counter |
| `refresh:{userId}:{tokenHash}` | 7d | Active refresh token registry |
| `session:visitor:{creatorSlug}` | 300s | Live visitor count per creator page |
| `notif:prefs:{userId}` | 3600s | Cached notification preferences |


---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

**Property Reflection:** After reviewing all testable criteria from the prework, the following consolidations were made:
- Properties 4 (Stripe donation idempotency) and 5 (Stripe subscription idempotency) share the same idempotency pattern and are merged into a single comprehensive idempotency property covering all Stripe webhook event types.
- Properties 3 (digital product SignedURL round-trip) and 7 (file upload/download round-trip, Req 18.7) both test the same S3 signed URL round-trip behavior and are merged into one property.
- Properties covering tier-based access (5.7) and visitor access (7.2) are kept separate as they test different actor types and different conditions.

---

### Property 1: Password length validation is universal

*For any* string submitted as a registration password, the system SHALL accept it if and only if its length is at least 8 characters; strings shorter than 8 characters SHALL always be rejected regardless of their content.

**Validates: Requirements 1.1**

---

### Property 2: Refresh token rotation invalidates previous token

*For any* valid refresh token, after it has been used once to obtain a new JWT, submitting the same refresh token a second time SHALL return HTTP 401 Unauthorized — the old token must never be reusable.

**Validates: Requirements 1.4**

---

### Property 3: Login rate limiting is enforced per IP

*For any* IP address, after exactly 10 failed login attempts within a 15-minute window, every subsequent login attempt from that IP within the same window SHALL return HTTP 429 Too Many Requests.

**Validates: Requirements 1.8**

---

### Property 4: Donation amount bounds are enforced

*For any* donation amount strictly less than 1 or strictly greater than 1000 (in the creator's configured currency), the donation initiation endpoint SHALL reject the request with a 4xx error. *For any* amount in the inclusive range [1, 1000], the request SHALL be accepted and a PaymentIntent created.

**Validates: Requirements 3.2**

---

### Property 5: Stripe webhook idempotency across all event types

*For any* Stripe event ID (covering donation, subscription, and commission payment events), processing the same webhook payload N times (N ≥ 1) SHALL result in exactly one Transaction record in the database — no duplicate records SHALL be created on repeated delivery.

**Validates: Requirements 3.8, 5.6**

---

### Property 6: S3 file upload/download round-trip

*For any* file whose MIME type is in the allowlist and whose size is within the 50 MB limit, uploading the file and then fetching the returned SignedURL SHALL yield a response body byte-for-byte identical to the original uploaded content.

**Validates: Requirements 2.4, 4.3, 18.7**

---

### Property 7: Product stock exhaustion marks product unavailable

*For any* product with an initial stock quantity N > 0, after exactly N successful purchase orders, the product SHALL be marked `available = false` and any subsequent order attempt SHALL be rejected — the stock count SHALL never go below zero.

**Validates: Requirements 4.7**

---

### Property 8: Subscription tier access control

*For any* supporter holding an active subscription to tier T, requesting any post whose required tier is T or lower in the tier hierarchy SHALL return HTTP 200 with full content. Requesting a post whose required tier is strictly above T SHALL return HTTP 403 Forbidden.

**Validates: Requirements 5.7, 7.2**

---

### Property 9: Commission status machine enforces valid transitions only

*For any* commission, only the following forward transitions SHALL succeed: `pending → accepted`, `accepted → in_progress`, `in_progress → delivered`, `delivered → completed`, and `pending → rejected`. Any attempt to transition to a non-adjacent or backward state SHALL be rejected with a 4xx error.

**Validates: Requirements 6.3**

---

### Property 10: Notification cleanup removes only expired records

*For any* set of notification records, after the cleanup job executes, every notification with `createdAt` older than 90 days SHALL be deleted, and every notification with `createdAt` within the last 90 days SHALL be retained unchanged.

**Validates: Requirements 9.7**

---

### Property 11: Withdrawal amount cannot exceed available balance

*For any* creator with an available balance B (total earnings minus pending withdrawals and platform fees), a withdrawal request for an amount A > B SHALL be rejected with HTTP 400 or 422. A withdrawal request for A ≤ B SHALL be accepted (subject to KYC approval).

**Validates: Requirements 10.6**

---

### Property 12: Zod schema validation returns 422 with field errors for all endpoints

*For any* API endpoint that accepts a request body, submitting a payload that violates the endpoint's Zod schema (missing required fields, wrong types, out-of-range values) SHALL return HTTP 422 Unprocessable Entity with a response body containing field-level error details identifying each invalid field.

**Validates: Requirements 14.6**

---

## Error Handling

### Error Response Format

All API errors follow a consistent JSON envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable description",
    "fields": {
      "email": ["Must be a valid email address"],
      "amount": ["Must be between 1 and 1000"]
    },
    "requestId": "uuid-v4"
  }
}
```

`fields` is only present for 422 responses. `requestId` is always present for traceability.

### HTTP Status Code Conventions

| Status | When Used |
|--------|-----------|
| 200 | Successful GET, PATCH |
| 201 | Successful POST (resource created) |
| 204 | Successful DELETE (no body) |
| 400 | Malformed request, webhook signature failure, business rule violation |
| 401 | Missing or invalid JWT, expired/invalid refresh token |
| 403 | Authenticated but insufficient role/tier, private profile, unverified email, KYC not approved |
| 404 | Resource not found |
| 409 | Conflict (duplicate slug, duplicate Stripe event) |
| 415 | Unsupported MIME type on file upload |
| 422 | Zod schema validation failure (field-level errors) |
| 429 | Rate limit exceeded |
| 500 | Unhandled server error (logged, generic message to client) |
| 503 | Health check failure (downstream service unavailable) |

### Error Handling by Layer

#### Validation Layer (Zod)
- All request bodies, query params, and route params validated via Zod schemas before reaching controllers
- Validation errors mapped to 422 with `fields` object
- Schema definitions co-located with routes in `{module}.schema.ts`

#### Authentication / Authorization
- JWT verification failure → 401 (token expired, invalid signature, missing)
- Refresh token not found / expired → 401 + clear storage
- Role check failure → 403
- Suspended user → 403 with `ACCOUNT_SUSPENDED` code

#### Stripe Webhook Handling
- Signature validation failure → 400 (event discarded, logged)
- Duplicate event ID (idempotency check) → 200 (acknowledged, no processing)
- Unknown event type → 200 (acknowledged, logged as warning)
- Processing failure → 500 (Stripe will retry)

#### File Upload
- MIME type not in allowlist → 415
- File size > 50 MB → 413 Payload Too Large
- S3 upload failure → 500 (logged, file not persisted)

#### Database Errors
- Unique constraint violation → 409
- Foreign key violation → 400
- Connection failure → 503 (health check will reflect this)

#### Global Error Handler
- All unhandled errors caught by Express `errorHandler` middleware
- Stack traces logged to stdout (structured JSON for log aggregation)
- Generic 500 response sent to client (no stack trace exposure)
- `requestId` included in all error responses for correlation

#### Socket.io Errors
- JWT auth failure on connection → socket disconnected immediately
- Reconnection with exponential backoff (max 5 retries, base 1s, multiplier 2)
- Room join failure → error event emitted to client

#### Worker / RabbitMQ Errors
- Message processing failure → message requeued with dead-letter exchange after 3 retries
- SendGrid delivery failure → logged, notification marked `failed`, no retry (avoid spam)
- Push notification failure → logged, token marked invalid if 410 Gone returned

---

## Testing Strategy

### Overview

The testing strategy uses a dual approach: **property-based tests** for universal correctness properties and **example-based unit/integration tests** for specific behaviors, edge cases, and infrastructure wiring.

### Property-Based Testing

**Library**: `fast-check` (TypeScript-native, works with Jest)

**Configuration**: Minimum 100 runs per property (`numRuns: 100` in `fc.assert`)

**Scope**: Backend service layer and pure utility functions (validation, state machines, financial calculations)

**Tag format**: Each property test is tagged with a comment:
```
// Feature: ko-fi-creator-platform, Property N: <property_text>
```

**Properties to implement** (one `fc.assert` block per property):

| Property | Test File | Arbitraries |
|----------|-----------|-------------|
| P1: Password length validation | `auth.service.spec.ts` | `fc.string()` of varying length |
| P2: Refresh token rotation | `auth.service.spec.ts` | `fc.uuid()` as token ID |
| P3: Login rate limiting | `rateLimiter.spec.ts` | `fc.ipV4()`, `fc.integer({ min: 11, max: 50 })` |
| P4: Donation amount bounds | `donation.service.spec.ts` | `fc.float()` across full range |
| P5: Stripe webhook idempotency | `webhook.service.spec.ts` | `fc.string()` as event ID, `fc.integer({ min: 2, max: 10 })` as repeat count |
| P6: S3 file round-trip | `file.service.spec.ts` | `fc.uint8Array()` as file content (mocked S3) |
| P7: Product stock exhaustion | `product.service.spec.ts` | `fc.integer({ min: 1, max: 100 })` as stock |
| P8: Subscription tier access | `post.service.spec.ts` | `fc.integer({ min: 1, max: 5 })` as tier level |
| P9: Commission state machine | `commission.service.spec.ts` | `fc.constantFrom(...invalidTransitions)` |
| P10: Notification cleanup | `notification.worker.spec.ts` | `fc.date()` as notification age |
| P11: Withdrawal balance check | `withdrawal.service.spec.ts` | `fc.float({ min: 0 })` as balance and amount |
| P12: Zod 422 validation | `validation.middleware.spec.ts` | `fc.record()` with missing/wrong-type fields |

### Unit Tests (Example-Based)

**Framework**: Jest + `ts-jest`

**Coverage target**: 80% line coverage on backend service layer

Key example-based test scenarios:

- Auth: valid login returns JWT + refresh token; OAuth2 creates user on first login; email verification flow
- Creator profile: slug uniqueness enforcement; private profile returns 403 for visitors
- Donations: PayPal fallback creates equivalent records; thank-you message displayed after donation
- Shop: discount code reduces price correctly (fixed and percentage); digital product download URL included in order confirmation
- Subscriptions: cancellation retains access until period end; `past_due` status on payment failure
- Commissions: creator can reject commission; messaging within commission thread
- Posts: scheduled post published by worker at correct time; tier-restricted post returns 403 for non-subscribers
- Dashboard: Socket.io event emitted on new donation; Redis cache populated on first stats request
- Notifications: preference settings respected (email disabled → no SendGrid call); notification marked read on panel open
- Withdrawals: KYC not approved → 403; platform fee recorded in Transaction
- Admin: non-admin role → 403 on `/admin/*`; CSV export contains correct date range
- i18n: missing translation falls back to English; RTL applied for Arabic locale
- Security: CORS rejects unknown origin; security headers present on all responses

### Integration Tests

**Framework**: Jest + Supertest + `testcontainers` (PostgreSQL, Redis, RabbitMQ)

Key integration scenarios:

- Full donation flow: POST `/donations/intent` → Stripe webhook → Donation + Transaction created + Notification enqueued
- Full subscription flow: POST `/subscriptions` → recurring webhook → Transaction updated + renewal date set
- Full file upload flow: POST `/files/upload` → S3 stored → GET `/files/signed-url/:key` → URL resolves
- Auth flow: register → verify email → login → refresh → logout
- Admin withdrawal approval: POST `/withdrawals` → Admin PATCH approve → Stripe payout initiated
- Health check: GET `/health` returns 200 with all services green

### Frontend Tests

**Framework**: Jest + React Native Testing Library + `@testing-library/react-native`

- Component snapshot tests for key screens (CreatorProfile, DonationForm, SubscriptionTierCard)
- Platform abstraction tests: `FilePicker.native.tsx` and `FilePicker.web.tsx` render correct elements
- `useAuth()` hook: token refresh on 401, logout clears storage
- `useDashboardStats()` hook: Socket.io events update state correctly
- i18n: `useTranslation()` returns correct strings per locale; RTL applied for Arabic

### PWA / Lighthouse

- Expo Web build: automated Lighthouse CI check in GitHub Actions
- Target: PWA score 100, Performance score > 90 on mobile
- Service worker registration verified in Playwright E2E smoke test

### CI Pipeline (GitHub Actions)

```
lint (ESLint + Prettier)
  → jest:backend (unit + property tests)
  → jest:worker (unit tests)
  → jest:frontend (component tests)
  → docker:build (backend, worker images)
  → expo:web:build
  → lighthouse:ci
  → deploy:vps (on main branch only)
```

Native app builds run separately via EAS Build on tag push.
