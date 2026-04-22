# Implementation Plan: Ko-Fi Creator Platform

## Overview

Full-stack creator monetization platform built as a TypeScript monorepo. The implementation follows a bottom-up dependency order: infrastructure scaffold → database → backend modules → worker service → frontend → tests → documentation. Each task builds directly on the previous, with no orphaned code.

## Tasks

- [x] 1. Monorepo scaffold, Docker Compose, Nginx, and CI/CD pipeline
  - Initialize the root monorepo with `package.json` workspaces pointing to `frontend/`, `backend/`, and `worker/`
  - Create `backend/` Node.js/Express TypeScript project: `tsconfig.json`, `package.json` with dependencies (`express`, `sequelize`, `pg`, `ioredis`, `amqplib`, `socket.io`, `stripe`, `zod`, `bcrypt`, `jsonwebtoken`, `multer`, `@aws-sdk/client-s3`, `helmet`, `cors`, `express-rate-limit`, `nodemailer`, `@sendgrid/mail`)
  - Create `worker/` TypeScript project: `tsconfig.json`, `package.json` with dependencies (`amqplib`, `@sendgrid/mail`, `expo-server-sdk`, `web-push`, `node-cron`)
  - Create `docker-compose.yml` defining services: `nginx`, `frontend`, `backend`, `postgres` (image: postgres:16), `redis` (image: redis:7), `rabbitmq` (image: rabbitmq:3-management), `worker`; add `restart: unless-stopped` and health checks on all services
  - Create `nginx/nginx.conf` with TLS 1.3 termination, reverse proxy rules routing `/api/` → backend:3000, `/socket.io/` → backend:3000, and `/` → frontend:8081; add security headers (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, `Referrer-Policy`)
  - Create `backend/src/app.ts` bootstrapping Express with `helmet`, `cors` (origin from `FRONTEND_ORIGIN` env), `body-parser`, and the global error handler middleware
  - Create `backend/src/config/database.ts` initializing Sequelize with PostgreSQL connection from env vars
  - Create `backend/src/config/redis.ts` initializing `ioredis` client
  - Create `backend/src/config/rabbitmq.ts` initializing `amqplib` connection and channel
  - Create `backend/src/middleware/errorHandler.ts` global Express error handler that returns the standard JSON error envelope with `requestId`
  - Create `.github/workflows/ci.yml` with stages: `lint` (ESLint + Prettier) → `jest:backend` → `jest:worker` → `jest:frontend` → `docker:build` (backend + worker images) → `expo:web:build` → `lighthouse:ci` → `deploy:vps` (main branch only)
  - _Requirements: 15.1, 15.3, 15.5, 14.1, 14.3, 14.8_

- [ ] 2. Database migrations and seeders (all 16 entities)
  - Create Sequelize migration files (in `backend/src/migrations/`) for all 16 entities in dependency order: `User`, `CreatorProfile`, `SubscriptionTier`, `Post`, `Transaction`, `Donation`, `Product`, `Order`, `Subscription`, `Commission`, `CommissionMessage`, `Notification`, `Withdrawal`, `FinancingGoal`, `KYCVerification`, `PushSubscription`
  - Each migration must define all columns, data types (UUID PKs with `UUIDV4` default, JSONB columns, enums), unique indexes (`Transaction.stripeEventId`, `Donation.stripePaymentIntentId`, `Donation.paypalOrderId`, `SubscriptionTier.stripePriceId`, `KYCVerification.stripeVerificationSessionId`), and foreign key constraints as specified in the ERD
  - Add `paranoid: true` (soft-delete `deletedAt` column) to `User`, `Post`, and `Product` migrations for RGPD compliance
  - Add index on `Notification.expiresAt` for the 90-day cleanup job
  - Create Sequelize model files in `backend/src/models/` for all 16 entities, mirroring the migration schema with TypeScript interfaces and Sequelize associations
  - Create `backend/src/seeders/` with: one Admin user (bcrypt-hashed password), two sample Creator profiles with slugs, three sample Products, two SubscriptionTiers, and one FinancingGoal
  - _Requirements: 15.7, 15.8, 14.2_

- [ ] 3. Backend: Auth module (JWT, refresh tokens, OAuth2, rate limiting, email verification)
  - [ ] 3.1 Implement `backend/src/modules/auth/auth.service.ts` with: `register` (bcrypt hash cost ≥ 12, generate 24h email verification token, enqueue SendGrid verification email via RabbitMQ), `login` (verify password, check `emailVerified`, issue JWT 1h + RefreshToken, store refresh token hash in Redis key `refresh:{userId}:{tokenHash}` TTL 7d), `refresh` (validate token from Redis, rotate — invalidate old, issue new), `logout` (delete Redis refresh token key), `verifyEmail` (validate token, set `emailVerified = true`)
  - [ ] 3.2 Implement `backend/src/modules/auth/auth.controller.ts` handling `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/verify-email`; on web set RefreshToken as HttpOnly cookie, on native return in JSON body
  - [ ] 3.3 Implement `backend/src/middleware/authenticate.ts` JWT verification middleware; attach `req.user` on success, return 401 on failure
  - [ ] 3.4 Implement `backend/src/middleware/authorize.ts` RBAC middleware factory `authorize(roles[])` returning 403 if `req.user.role` not in allowed roles
  - [ ] 3.5 Implement `backend/src/middleware/rateLimiter.ts` using `express-rate-limit` with Redis store; configure login endpoint at 10 attempts / 15 min / IP, returning 429 on breach; store key pattern `ratelimit:login:{ip}` TTL 900s
  - [ ] 3.6 Implement OAuth2 flow in `backend/src/modules/auth/auth.oauth.ts`: `GET /auth/oauth/google` and `GET /auth/oauth/github` redirect handlers; callback creates User on first login, issues JWT + RefreshToken
  - [ ] 3.7 Create `backend/src/modules/auth/auth.schema.ts` with Zod schemas for register, login, and refresh payloads
  - [ ]* 3.8 Write property test for password length validation (Property 1)
    - **Property 1: Password length validation is universal**
    - **Validates: Requirements 1.1**
    - File: `backend/tests/auth.service.spec.ts`; use `fc.string()` of varying length; assert accept iff length ≥ 8
  - [ ]* 3.9 Write property test for refresh token rotation (Property 2)
    - **Property 2: Refresh token rotation invalidates previous token**
    - **Validates: Requirements 1.4**
    - File: `backend/tests/auth.service.spec.ts`; use `fc.uuid()` as token ID; assert second use returns 401
  - [ ]* 3.10 Write property test for login rate limiting (Property 3)
    - **Property 3: Login rate limiting is enforced per IP**
    - **Validates: Requirements 1.8**
    - File: `backend/tests/rateLimiter.spec.ts`; use `fc.ipV4()` and `fc.integer({ min: 11, max: 50 })`; assert 429 after 10th attempt
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 1.11_

- [x] 4. Backend: Creator Profiles module
  - [x] 4.1 Implement `backend/src/modules/creator/creator.service.ts` with: `getBySlug` (return 403 if `isPrivate` and unauthenticated), `updateProfile` (validate bio ≤ 500 chars, update display name, bio, social links, thank-you message), `uploadAvatar` / `uploadBanner` (store in S3 at `avatars/{creatorId}/{filename}` / `banners/{creatorId}/{filename}`, return 15-min SignedURL), `setPrivate`, `generateSitemap` (emit `sitemap.xml` entries for all public profiles)
  - [x] 4.2 Implement `backend/src/modules/creator/creator.controller.ts` handling `GET /creators/:slug`, `PUT /creators/me/profile`, `POST /creators/me/avatar`, `POST /creators/me/banner`
  - [x] 4.3 Create `backend/src/modules/creator/creator.schema.ts` Zod schemas for profile update payload
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [x] 5. Backend: Files module (S3 upload/download + signed URLs)
  - [x] 5.1 Implement `backend/src/modules/files/file.service.ts` with: `upload` (validate MIME type against allowlist — `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `application/pdf`, `application/zip`; enforce 50 MB max; store in private S3 bucket; return S3 object key), `getSignedUrl` (generate 15-min pre-signed GET URL for a given S3 key), `deleteObject` (remove S3 object)
  - [x] 5.2 Implement `backend/src/modules/files/file.controller.ts` handling `POST /files/upload` (multipart, uses `multer` middleware) and `GET /files/signed-url/:key`; return 415 for invalid MIME, 413 for oversized files
  - [x] 5.3 Implement `backend/src/middleware/upload.ts` multer configuration with memory storage, 50 MB limit, and MIME type filter
  - [x]* 5.4 Write property test for S3 file upload/download round-trip (Property 6)
    - **Property 6: S3 file upload/download round-trip**
    - **Validates: Requirements 2.4, 4.3, 18.7**
    - File: `backend/tests/file.service.spec.ts`; use `fc.uint8Array()` as file content with mocked S3 client; assert response body bytes identical to uploaded content
  - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7_

- [x] 6. Backend: Donations module (Stripe PaymentIntent + PayPal + webhooks)
  - [x] 6.1 Implement `backend/src/modules/donations/donation.service.ts` with: `createIntent` (validate amount 1–1000, create Stripe PaymentIntent, return client secret), `handleStripeWebhook` (verify signature, idempotency check on `stripeEventId`, create Donation + Transaction records, enqueue Creator notification via RabbitMQ, enqueue Supporter confirmation email), `handlePaypalWebhook` (verify PayPal signature, create equivalent Donation + Transaction records)
  - [x] 6.2 Implement `backend/src/modules/donations/donation.controller.ts` handling `POST /donations/intent`, `POST /donations/webhook/stripe`, `POST /donations/webhook/paypal`; return 400 on webhook signature failure
  - [x] 6.3 Create `backend/src/modules/donations/donation.schema.ts` Zod schemas for donation intent payload
  - [x]* 6.4 Write property test for donation amount bounds (Property 4)
    - **Property 4: Donation amount bounds are enforced**
    - **Validates: Requirements 3.2**
    - File: `backend/tests/donation.service.spec.ts`; use `fc.float()` across full range; assert reject for < 1 or > 1000, accept for [1, 1000]
  - [x]* 6.5 Write property test for Stripe webhook idempotency (Property 5)
    - **Property 5: Stripe webhook idempotency across all event types**
    - **Validates: Requirements 3.8, 5.6**
    - File: `backend/tests/webhook.service.spec.ts`; use `fc.string()` as event ID and `fc.integer({ min: 2, max: 10 })` as repeat count; assert exactly one Transaction record created
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9_

- [x] 7. Backend: Shop & Products module (S3 uploads, orders, signed URLs)
  - [x] 7.1 Implement `backend/src/modules/shop/product.service.ts` with: `create` (validate ≤ 10 files, store files in S3 at `products/{creatorId}/{filename}`, create Product record), `update`, `delete`, `list`, `getById`, `decrementStock` (decrement stock, set `available = false` when stock reaches 0, reject order if `available = false`), `applyDiscount` (validate discount code, compute final price for fixed or percentage discount)
  - [x] 7.2 Implement `backend/src/modules/shop/order.service.ts` with: `create` (verify product available, create Stripe PaymentIntent, on webhook confirmation create Order + Transaction, generate SignedURL for digital products, enqueue order confirmation email), `getSignedDownloadUrl` (verify Order ownership, generate fresh 15-min SignedURL)
  - [x] 7.3 Implement `backend/src/modules/shop/shop.controller.ts` handling `GET /products`, `POST /products`, `PUT /products/:id`, `DELETE /products/:id`, `GET /orders/me`, `GET /orders/:id`, `GET /products/:id/download`
  - [x] 7.4 Create `backend/src/modules/shop/shop.schema.ts` Zod schemas for product create/update and order payloads
  - [x]* 7.5 Write property test for product stock exhaustion (Property 7)
    - **Property 7: Product stock exhaustion marks product unavailable**
    - **Validates: Requirements 4.7**
    - File: `backend/tests/product.service.spec.ts`; use `fc.integer({ min: 1, max: 100 })` as stock; assert `available = false` after N orders and rejection on N+1
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_

- [x] 8. Backend: Subscriptions module (Stripe recurring + webhooks)
  - [x] 8.1 Implement `backend/src/modules/subscriptions/subscription.service.ts` with: `subscribe` (enforce ≤ 5 tiers per creator at service layer, create Stripe recurring subscription with `stripePriceId`, create Subscription record with status `active`), `handleStripeWebhook` (idempotency check on `stripeEventId`; on `invoice.payment_succeeded` create Transaction + update `currentPeriodEnd`; on `invoice.payment_failed` set status `past_due` + enqueue payment failure email; on `customer.subscription.deleted` set status `cancelled`), `cancel` (cancel Stripe subscription, set status `cancelled`, retain `currentPeriodEnd` for access)
  - [x] 8.2 Implement `backend/src/modules/subscriptions/subscription.controller.ts` handling `POST /subscriptions`, `DELETE /subscriptions/:id`, `POST /subscriptions/webhook/stripe`
  - [x] 8.3 Create `backend/src/modules/subscriptions/subscription.schema.ts` Zod schemas
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [x] 9. Backend: Commissions module (Kanban state machine + messaging)
  - [x] 9.1 Implement `backend/src/modules/commissions/commission.service.ts` with: `create` (check `commissionsEnabled` on CreatorProfile, create Commission with status `pending`, enqueue Creator notification), `transition` (enforce valid state machine: `pending→accepted`, `accepted→in_progress`, `in_progress→delivered`, `delivered→completed`, `pending→rejected`; reject invalid transitions with 400; on `delivered` enqueue Supporter notification; on `rejected` enqueue Supporter notification), `handlePaymentWebhook` (on Stripe confirmation create Transaction, transition to `in_progress`), `addMessage` (create CommissionMessage record)
  - [x] 9.2 Implement `backend/src/modules/commissions/commission.controller.ts` handling `GET /commissions`, `POST /commissions`, `GET /commissions/:id`, `PATCH /commissions/:id/status`, `POST /commissions/:id/messages`
  - [x] 9.3 Create `backend/src/modules/commissions/commission.schema.ts` Zod schemas for commission create, status transition, and message payloads
  - [x]* 9.4 Write property test for commission state machine (Property 9)
    - **Property 9: Commission status machine enforces valid transitions only**
    - **Validates: Requirements 6.3**
    - File: `backend/tests/commission.service.spec.ts`; use `fc.constantFrom(...invalidTransitions)` to generate invalid state pairs; assert all invalid transitions return 4xx
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8_

- [x] 10. Backend: Posts module (visibility tiers, scheduling)
  - [x] 10.1 Implement `backend/src/modules/posts/post.service.ts` with: `create` (accept title, body, optional media S3 keys, visibility setting, optional `requiredTierId`, optional `scheduledAt`; set status `scheduled` if `scheduledAt` provided, else `published`; on publish enqueue `post.published` RabbitMQ job), `getContent` (check visibility: return 403 for unauthenticated on `supporters_only`/tier posts; for tier posts verify active Subscription with tier ≤ required tier), `update`, `delete`
  - [x] 10.2 Implement `backend/src/modules/posts/post.controller.ts` handling `GET /posts`, `POST /posts`, `GET /posts/:id`, `GET /posts/:id/content`, `PUT /posts/:id`, `DELETE /posts/:id`
  - [x] 10.3 Create `backend/src/modules/posts/post.schema.ts` Zod schemas for post create/update
  - [x]* 10.4 Write property test for subscription tier access control (Property 8)
    - **Property 8: Subscription tier access control**
    - **Validates: Requirements 5.7, 7.2**
    - File: `backend/tests/post.service.spec.ts`; use `fc.integer({ min: 1, max: 5 })` as tier level; assert 200 for tier ≤ required, 403 for tier > required
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

- [ ] 11. Backend: Realtime Dashboard module (Socket.io + Redis cache)
  - [ ] 11.1 Implement `backend/src/modules/dashboard/dashboard.service.ts` with: `getStats` (check Redis key `dashboard:stats:{creatorId}` TTL 60s; on miss query PostgreSQL for today/month/all-time earnings, active subscriber count, recent donations; populate cache), `invalidateCache` (delete Redis key, recompute and repopulate), `getEarningsChart` (30-day rolling donation aggregation)
  - [ ] 11.2 Implement `backend/src/config/socket.ts` Socket.io server setup: JWT auth middleware on connection (disconnect on failure), join Creator to room `creator:{creatorId}` on connect; emit `dashboard:donation`, `dashboard:subscription`, `dashboard:order`, `dashboard:stats`, `dashboard:visitor` events from respective service hooks; configure exponential backoff reconnection (base 1s, multiplier 2, max 5 retries)
  - [ ] 11.3 Implement `backend/src/modules/dashboard/dashboard.controller.ts` handling `GET /dashboard/stats` and `GET /dashboard/earnings`
  - [ ] 11.4 Wire Socket.io event emissions into donation, subscription, and order service methods (emit to `creator:{creatorId}` room after each confirmed event)
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

- [ ] 12. Backend: Notifications module (RabbitMQ producer)
  - [ ] 12.1 Implement `backend/src/modules/notifications/notification.service.ts` with: `create` (create Notification record with `expiresAt = createdAt + 90 days`, publish message to RabbitMQ `notifications` queue), `list` (paginated, for authenticated user), `markAllRead` (bulk update `read = true`), `updatePreferences` (update `notifEmail` / `notifPush` on User, cache in Redis `notif:prefs:{userId}` TTL 3600s)
  - [ ] 12.2 Implement `backend/src/modules/notifications/notification.controller.ts` handling `GET /notifications`, `PATCH /notifications/read-all`, `PUT /notifications/preferences`
  - [ ] 12.3 Implement `backend/src/modules/notifications/pushSubscription.service.ts` with: `register` (upsert PushSubscription record for native Expo token or web VAPID subscription JSON), `unregister`
  - [ ] 12.4 Add `POST /notifications/push-subscription` endpoint for push token/VAPID registration
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7_

- [ ] 13. Backend: Withdrawals & KYC module (Stripe Identity)
  - [ ] 13.1 Implement `backend/src/modules/withdrawals/kyc.service.ts` with: `initiate` (create Stripe Identity verification session, create KYCVerification record with status `pending`), `handleWebhook` (on Stripe Identity result update KYCVerification status to `approved` or `rejected`)
  - [ ] 13.2 Implement `backend/src/modules/withdrawals/withdrawal.service.ts` with: `create` (verify KYCVerification status `approved` — return 403 if not; compute available balance = total earnings − pending withdrawals − platform fees; reject if amount > balance with 422; apply configurable platform fee default 5%; create Withdrawal record with status `pending`), `approve` (Admin only: initiate Stripe payout to IBAN, update status to `processing`, enqueue confirmation email), `list`
  - [ ] 13.3 Implement `backend/src/modules/withdrawals/withdrawal.controller.ts` handling `POST /withdrawals`, `GET /withdrawals/me`, `POST /kyc/initiate`, `POST /kyc/webhook/stripe-identity`
  - [ ] 13.4 Create Zod schemas for withdrawal and KYC payloads
  - [ ]* 13.5 Write property test for withdrawal balance check (Property 11)
    - **Property 11: Withdrawal amount cannot exceed available balance**
    - **Validates: Requirements 10.6**
    - File: `backend/tests/withdrawal.service.spec.ts`; use `fc.float({ min: 0 })` for balance and amount; assert reject for amount > balance, accept for amount ≤ balance
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9_

- [ ] 14. Backend: Admin Panel module
  - [ ] 14.1 Implement `backend/src/modules/admin/admin.service.ts` with: `listUsers` (paginated, filterable by role/date/status), `suspendUser` (set account suspended, invalidate all Redis refresh tokens for that user), `reactivateUser`, `removePost`, `removeProduct`, `listWithdrawals` (pending queue), `approveWithdrawal` (delegate to withdrawal.service), `rejectWithdrawal`, `getPlatformStats` (total users, transaction volume daily/monthly, active subscriptions, pending withdrawal total), `exportTransactionsCsv` (stream CSV for date range)
  - [ ] 14.2 Implement `backend/src/modules/admin/admin.controller.ts` handling all `/admin/*` routes; apply `authorize(['admin'])` middleware to all routes; return 403 for non-admin roles
  - [ ] 14.3 Create Zod schemas for admin action payloads (user patch, withdrawal patch, CSV export query)
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

- [ ] 15. Backend: Security, validation middleware, and health endpoint
  - [ ] 15.1 Implement `backend/src/middleware/validate.ts` middleware factory `validate(schema)` that runs Zod parse on `req.body` / `req.query` / `req.params` and returns 422 with field-level errors on failure
  - [ ] 15.2 Add `GET /health` endpoint returning 200 JSON with connectivity status for PostgreSQL, Redis, and RabbitMQ; return 503 if any service is unreachable
  - [ ] 15.3 Implement RGPD endpoints in `backend/src/modules/auth/`: `GET /auth/me/export` (return all personal data as JSON) and `DELETE /auth/me` (hard-delete personal data, anonymize Transaction records, soft-delete User)
  - [ ] 15.4 Enforce AES-256 encryption at rest for sensitive fields (IBAN in Withdrawal) using a Sequelize `beforeSave` / `afterFind` hook with Node.js `crypto` module
  - [ ]* 15.5 Write property test for Zod 422 validation (Property 12)
    - **Property 12: Zod schema validation returns 422 with field errors for all endpoints**
    - **Validates: Requirements 14.6**
    - File: `backend/tests/validation.middleware.spec.ts`; use `fc.record()` with missing/wrong-type fields against each module's Zod schema; assert 422 with `fields` object in response
  - _Requirements: 14.3, 14.4, 14.5, 14.6, 14.7, 14.8, 15.6_

- [ ] 16. Checkpoint — Backend complete
  - Ensure all backend unit and property tests pass (`jest --runInBand --testPathPattern=backend/tests`)
  - Verify `/health` returns 200 with all services green in Docker Compose environment
  - Ask the user if questions arise before proceeding to the worker service.

- [ ] 17. Worker service (RabbitMQ consumer, SendGrid, push notifications, scheduled jobs)
  - [ ] 17.1 Implement `worker/src/consumers/notification.consumer.ts`: consume `notifications` queue; read `notif:prefs:{userId}` from Redis; if `notifEmail` enabled call SendGrid `send()`; if `notifPush` enabled and platform `native` call Expo Push API via `expo-server-sdk`; if platform `web` call Web Push via `web-push` with stored VAPID subscription; on 410 Gone from push API mark token invalid; on SendGrid failure log and mark notification `failed` (no retry)
  - [ ] 17.2 Implement `worker/src/consumers/postPublished.consumer.ts`: consume `post.published` queue; query all active Subscribers of the Creator; batch-enqueue individual notification messages back to `notifications` queue
  - [ ] 17.3 Implement `worker/src/consumers/scheduler.consumer.ts` using `node-cron`: every minute query Posts with `status = scheduled` and `scheduledAt <= now()`; update status to `published`; enqueue `post.published` job; every day at midnight enqueue `cleanup.notifications` job
  - [ ] 17.4 Implement `worker/src/consumers/cleanup.consumer.ts`: consume `cleanup.notifications` queue; delete Notification records where `expiresAt < now()` (older than 90 days)
  - [ ] 17.5 Implement `worker/src/index.ts` bootstrapping all consumers and connecting to RabbitMQ with dead-letter exchange (3 retries before DLQ)
  - [ ]* 17.6 Write property test for notification cleanup (Property 10)
    - **Property 10: Notification cleanup removes only expired records**
    - **Validates: Requirements 9.7**
    - File: `worker/tests/notification.worker.spec.ts`; use `fc.date()` as notification age; assert records older than 90 days deleted, newer records retained
  - _Requirements: 9.2, 9.3, 9.7, 7.5, 7.7_

- [x] 18. Frontend: Expo project setup (SDK 51, Router v3, NativeWind, i18n, auth context)
  - Initialize `frontend/` with `npx create-expo-app` targeting SDK 51; configure `app.json` with `scheme`, `web.bundler: metro`, deep linking, and PWA manifest fields (name, icons 192×192 and 512×512, `display: standalone`, theme color, background color)
  - Install and configure NativeWind v4: `tailwind.config.js` with `content` paths, `babel.config.js` with NativeWind preset, `global.css` import in `_layout.tsx`
  - Install Expo Router v3; create `frontend/app/_layout.tsx` as root layout wrapping `<AuthProvider>`, `<I18nProvider>`, `<SocketProvider>`, and `<Stack>`
  - Implement `frontend/lib/storage.ts` platform abstraction: `.native.ts` wraps `expo-secure-store` for JWT/refresh token; `.web.ts` wraps `js-cookie` for HttpOnly cookie management
  - Implement `frontend/lib/api.ts` Axios (or `fetch`) client with base URL from env, JWT `Authorization` header injection, and 401 interceptor that calls `refreshToken()` then retries once before redirecting to login
  - Implement `frontend/lib/i18n.ts` using `expo-localization` + `i18n-js`: load `fr`, `en`, `ar` translation JSON files; detect device locale; apply `I18nManager.forceRTL(true)` when locale is `ar`; persist selected locale in `AsyncStorage` (native) or cookie (web)
  - Implement `frontend/lib/socket.ts` `SocketProvider` and `useSocket()` hook: initialize `socket.io-client` with JWT auth, handle reconnection with exponential backoff (base 1s, multiplier 2, max 5 retries), expose `on` / `off` / `emit`
  - Implement `frontend/hooks/useAuth.ts` context: `login`, `logout`, `refreshToken`, `user`, `isAuthenticated`; auth guard using `useSegments()` + `useRouter()` to redirect unauthenticated users from protected routes
  - Create `frontend/app/(tabs)/_layout.tsx` tab navigator with tabs: Home, Explore, Dashboard (creator only), Supporter (supporter only), Notifications
  - _Requirements: 17.1, 17.2, 17.6, 17.7, 17.8, 12.1, 12.2, 12.3, 12.4, 13.1_

- [x] 19. Frontend: Auth screens (login, register, OAuth2)
  - Implement `frontend/app/(auth)/login.tsx`: email/password form with NativeWind styling; call `POST /auth/login`; on success store token via `TokenStorage` and navigate to tabs; display 403 error for unverified email with resend link
  - Implement `frontend/app/(auth)/register.tsx`: email/password/role form; call `POST /auth/register`; show success message prompting email verification
  - Implement `frontend/components/OAuthButton.tsx`: wraps `expo-auth-session` for Google and GitHub; on native use `AuthSession.startAsync`; on web use standard OAuth2 redirect; on success call backend OAuth callback and store token
  - Add language selector component in navigation header calling `i18n.changeLocale()` and persisting selection
  - _Requirements: 1.1, 1.2, 1.6, 1.10, 1.11, 12.3, 12.4_

- [x] 20. Frontend: Creator public profile + explore screens
  - Implement `frontend/app/[slug]/index.tsx`: fetch `GET /creators/:slug`; display display name, bio, avatar, banner, social links, active FinancingGoals, published Posts list, SubscriptionTiers, and shop Products; on web use Expo Router server rendering for SEO; show 403 message for private profiles
  - Implement `frontend/app/(tabs)/explore.tsx`: search/browse creators; paginated list with creator cards (avatar, name, bio excerpt)
  - Implement `frontend/app/[slug]/shop.tsx`: list Creator's Products with price, type badge, and buy button
  - Implement responsive layouts using NativeWind breakpoints: single-column on mobile, multi-column on web (md: breakpoint)
  - _Requirements: 2.1, 2.2, 2.5, 2.6, 17.9_

- [x] 21. Frontend: Donation flow (Stripe native + web)
  - Implement `frontend/components/DonationForm.tsx`: amount input (1–1000), currency display, submit button; call `POST /donations/intent` to get client secret
  - Implement `frontend/components/PaymentSheet.native.tsx`: use `@stripe/stripe-react-native` `usePaymentSheet()` to present native payment sheet; on success show Creator's thank-you message
  - Implement `frontend/components/PaymentSheet.web.tsx`: use `@stripe/stripe-js` + Stripe Elements `CardElement`; on success show thank-you message
  - Add PayPal fallback button using PayPal JS SDK on web; on confirmation call `POST /donations/webhook/paypal` equivalent client flow
  - _Requirements: 3.1, 3.2, 3.7, 3.9_

- [x] 22. Frontend: Shop screens + order flow
  - Implement `frontend/app/[slug]/shop.tsx` product detail modal/screen: show title, description, price, discount code input field; call order creation flow
  - Implement `frontend/components/FilePicker.native.tsx`: use `expo-image-picker` for images and `expo-document-picker` for files
  - Implement `frontend/components/FilePicker.web.tsx`: use `<input type="file">` wrapped in a platform-aware abstraction component
  - Implement `frontend/app/(tabs)/supporter/orders.tsx`: list Supporter's orders; for digital products show "Download" button that calls `GET /products/:id/download` to get fresh SignedURL and opens it
  - Implement Creator shop management screen `frontend/app/(tabs)/dashboard/shop.tsx`: list/create/edit/delete products, upload product files via `FilePicker`, set stock and discount codes
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.8, 17.3, 17.4, 17.5_

- [x] 23. Frontend: Subscription screens
  - Implement `frontend/components/SubscriptionTierCard.tsx`: display tier name, price, benefits list, subscribe button
  - Implement subscription flow: call `POST /subscriptions` with `tierId`; present Stripe payment sheet (native) or Elements (web); on success show confirmation
  - Implement `frontend/app/(tabs)/supporter/subscriptions.tsx`: list active subscriptions with renewal date and cancel button; call `DELETE /subscriptions/:id` on cancel with confirmation dialog
  - Implement Creator tier management in `frontend/app/(tabs)/dashboard/settings.tsx`: create/edit/delete SubscriptionTiers (max 5 enforced in UI)
  - _Requirements: 5.1, 5.2, 5.5_

- [x] 24. Frontend: Commission screens (Kanban board)
  - Implement `frontend/app/(tabs)/dashboard/commissions.tsx` Kanban board: columns for each status (`pending`, `accepted`, `in_progress`, `delivered`, `completed`, `rejected`); drag-and-drop or button-based status transition calling `PATCH /commissions/:id/status`
  - Implement commission detail screen with messaging thread: display CommissionMessages, text input to send new message via `POST /commissions/:id/messages`
  - Implement Supporter commission request form: description, price negotiation, submit calling `POST /commissions`
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

- [x] 25. Frontend: Posts screens
  - Implement `frontend/app/(tabs)/dashboard/posts.tsx` Creator post management: list posts with status badges, create/edit post form with rich text body, media upload via `FilePicker`, visibility selector (public / supporters_only / tier), scheduled publish date picker
  - Implement post detail screen accessible from Creator profile: render full body for authorized users; show 403 paywall with SubscriptionTier upsell for restricted posts; include micro-donation prompt component
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.6_

- [x] 26. Frontend: Creator dashboard (Socket.io realtime)
  - Implement `frontend/app/(tabs)/dashboard/index.tsx`: on mount call `GET /dashboard/stats` for initial data; subscribe to Socket.io events `dashboard:donation`, `dashboard:subscription`, `dashboard:order`, `dashboard:stats`, `dashboard:visitor` via `useDashboardStats()` hook to update state in real time
  - Implement `frontend/hooks/useDashboardStats.ts`: merge REST initial state with Socket.io event stream; expose `todayEarnings`, `monthEarnings`, `allTimeEarnings`, `activeSubscribers`, `visitorCount`, `recentDonations`
  - Implement `frontend/components/DonationChart.tsx`: 30-day rolling bar/line chart (using `react-native-chart-kit` or `victory-native`) updated on `dashboard:donation` events
  - _Requirements: 8.1, 8.2, 8.3, 8.6, 8.7_

- [x] 27. Frontend: Notifications screen
  - Implement `frontend/app/(tabs)/notifications.tsx` (or notification panel): fetch `GET /notifications`; display list with read/unread state; on open call `PATCH /notifications/read-all`
  - Implement `frontend/components/PushRegistration.native.tsx`: request push permission via `expo-notifications`; register Expo push token with `POST /notifications/push-subscription`
  - Implement `frontend/components/PushRegistration.web.tsx`: request browser push permission; create VAPID subscription via `navigator.serviceWorker` + `pushManager.subscribe()`; register with `POST /notifications/push-subscription`
  - Implement notification preferences screen: toggles for email/push per event type; call `PUT /notifications/preferences`
  - _Requirements: 9.3, 9.4, 9.5, 9.6, 13.7_

- [x] 28. Frontend: Withdrawals & KYC screens
  - Implement `frontend/app/(tabs)/dashboard/settings.tsx` withdrawal section: available balance display, withdrawal request form (amount + IBAN), submit calling `POST /withdrawals`; show 403 KYC prompt if not approved
  - Implement KYC initiation flow: button calling `POST /kyc/initiate`; redirect to Stripe Identity hosted verification URL; show pending/approved/rejected status
  - Implement withdrawal history list showing status badges
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.7, 10.9_

- [x] 29. Frontend: Admin panel screens
  - Implement `frontend/app/(tabs)/dashboard/admin/` screens (admin role guard): users list with pagination/filter, suspend/reactivate buttons; content moderation (remove post/product); withdrawal approval queue with approve/reject buttons; platform stats dashboard; CSV export button calling `GET /admin/export/transactions` with date range picker
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.7_

- [x] 30. Frontend: PWA config (Expo Web manifest, service worker)
  - Verify `app.json` `web` section includes valid `manifest.json` fields: `name`, `short_name`, `icons` (192×192 and 512×512 PNG), `theme_color`, `background_color`, `display: standalone`, `start_url`
  - Implement `frontend/public/service-worker.js` (or configure `expo-service-worker`): cache application shell and static assets on install; cache last-visited creator profile screen using a cache-first strategy; implement stale-while-revalidate for API responses on Expo Web
  - Implement offline indicator banner component: detect `navigator.onLine` (web) / `NetInfo` (native); display banner when offline; auto-refresh stale content on reconnect
  - Add Lighthouse CI step in `.github/workflows/ci.yml` asserting PWA score = 100 and performance score > 90 on mobile
  - _Requirements: 13.2, 13.3, 13.4, 13.5, 13.6, 13.8_

- [x] 31. Checkpoint — Frontend complete
  - Ensure all frontend component tests pass (`jest --runInBand --testPathPattern=frontend/tests`)
  - Verify Expo Web build compiles without errors (`expo export --platform web`)
  - Ask the user if questions arise before proceeding to property-based tests.

- [x] 32. Property-based tests — fast-check (all 12 properties)
  - [x] 32.1 Verify P1 property test in `backend/tests/auth.service.spec.ts` covers `fc.string()` of all lengths with `numRuns: 100`; tag comment: `// Feature: ko-fi-creator-platform, Property 1: Password length validation is universal`
  - [x] 32.2 Verify P2 property test in `backend/tests/auth.service.spec.ts` covers `fc.uuid()` token rotation with `numRuns: 100`; tag: `Property 2: Refresh token rotation invalidates previous token`
  - [x] 32.3 Verify P3 property test in `backend/tests/rateLimiter.spec.ts` covers `fc.ipV4()` + `fc.integer({ min: 11, max: 50 })` with `numRuns: 100`; tag: `Property 3: Login rate limiting is enforced per IP`
  - [x] 32.4 Verify P4 property test in `backend/tests/donation.service.spec.ts` covers `fc.float()` full range with `numRuns: 100`; tag: `Property 4: Donation amount bounds are enforced`
  - [x] 32.5 Verify P5 property test in `backend/tests/webhook.service.spec.ts` covers `fc.string()` event ID + `fc.integer({ min: 2, max: 10 })` repeat count with `numRuns: 100`; tag: `Property 5: Stripe webhook idempotency across all event types`
  - [x] 32.6 Verify P6 property test in `backend/tests/file.service.spec.ts` covers `fc.uint8Array()` with mocked S3 client with `numRuns: 100`; tag: `Property 6: S3 file upload/download round-trip`
  - [x] 32.7 Verify P7 property test in `backend/tests/product.service.spec.ts` covers `fc.integer({ min: 1, max: 100 })` stock with `numRuns: 100`; tag: `Property 7: Product stock exhaustion marks product unavailable`
  - [x] 32.8 Verify P8 property test in `backend/tests/post.service.spec.ts` covers `fc.integer({ min: 1, max: 5 })` tier level with `numRuns: 100`; tag: `Property 8: Subscription tier access control`
  - [x] 32.9 Verify P9 property test in `backend/tests/commission.service.spec.ts` covers `fc.constantFrom(...invalidTransitions)` with `numRuns: 100`; tag: `Property 9: Commission status machine enforces valid transitions only`
  - [x] 32.10 Verify P10 property test in `worker/tests/notification.worker.spec.ts` covers `fc.date()` notification age with `numRuns: 100`; tag: `Property 10: Notification cleanup removes only expired records`
  - [x] 32.11 Verify P11 property test in `backend/tests/withdrawal.service.spec.ts` covers `fc.float({ min: 0 })` balance and amount with `numRuns: 100`; tag: `Property 11: Withdrawal amount cannot exceed available balance`
  - [x] 32.12 Verify P12 property test in `backend/tests/validation.middleware.spec.ts` covers `fc.record()` with missing/wrong-type fields for each module schema with `numRuns: 100`; tag: `Property 12: Zod schema validation returns 422 with field errors for all endpoints`
  - _Requirements: 1.1, 1.4, 1.8, 3.2, 3.8, 5.6, 2.4, 4.3, 18.7, 4.7, 5.7, 7.2, 6.3, 9.7, 10.6, 14.6_

- [x] 33. `.env.example` and README
  - Create `.env.example` at repo root listing all required environment variables with placeholder values and inline comments, covering: `DATABASE_URL`, `REDIS_URL`, `RABBITMQ_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_IDENTITY_WEBHOOK_SECRET`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `SENDGRID_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`, `AWS_REGION`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `FRONTEND_ORIGIN`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `PLATFORM_FEE_PERCENT`, `ENCRYPTION_KEY`
  - Create `README.md` at repo root with: project overview, prerequisites (Docker, Node 20, Expo CLI), local development setup steps (`cp .env.example .env` → `docker-compose up` → `cd frontend && npx expo start`), running tests (`npm run test` in each workspace), EAS Build instructions for native app, and CI/CD pipeline description
  - _Requirements: 15.2_

- [x] 34. Final checkpoint — All tests pass
  - Run full test suite across all workspaces and confirm all tests pass
  - Verify Docker Compose stack starts cleanly with all health checks green
  - Ensure all 12 property-based tests execute with `numRuns: 100` without failures
  - Ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints at tasks 16, 31, and 34 ensure incremental validation
- All 12 property-based tests (Properties 1–12) are distributed as sub-tasks close to their implementation tasks for early error detection
- The design uses TypeScript throughout — no language selection was required
- Property tests use `fast-check` with `numRuns: 100` minimum per property
