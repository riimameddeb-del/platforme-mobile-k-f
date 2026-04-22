# Requirements Document

## Introduction

A full-stack creator support platform inspired by Ko-Fi, enabling creators to receive donations, sell products, manage subscriptions, and publish content. The platform operates as a unified codebase targeting both native mobile (iOS/Android via Expo Go) and web browser via Expo Web. It supports four actor types — Visitor, Supporter, Creator, and Admin — across 11 functional modules. The stack is React Native + Expo SDK 51 (Expo Router v3) + NativeWind + Node.js/Express + PostgreSQL 16 + Redis + Stripe, deployed via Docker Compose with Nginx and a GitHub Actions CI/CD pipeline.

---

## Glossary

- **System**: The Ko-Fi Creator Platform as a whole
- **Frontend**: The React Native + Expo SDK 51 application using Expo Router v3, running on mobile (iOS/Android) and web via Expo Web
- **Backend**: The Node.js/Express REST API
- **Worker**: The RabbitMQ consumer service for async processing
- **Visitor**: An unauthenticated user browsing public creator profiles
- **Supporter**: An authenticated user who donates, subscribes, or purchases products
- **Creator**: An authenticated user who publishes content, manages a shop, and receives payments
- **Admin**: An authenticated platform operator with moderation and management privileges
- **CreatorProfile**: The public-facing profile page of a Creator, accessible at `/[slug]`
- **Post**: A piece of content published by a Creator, optionally restricted by subscription tier
- **Donation**: A one-time payment from a Supporter to a Creator
- **Product**: A digital or physical item listed in a Creator's shop
- **Order**: A completed purchase of one or more Products by a Supporter
- **SubscriptionTier**: A recurring membership level defined by a Creator with associated benefits
- **Subscription**: An active recurring payment relationship between a Supporter and a Creator tier
- **Commission**: A custom work request from a Supporter to a Creator, managed via a Kanban workflow
- **Transaction**: A financial record of any payment event on the platform
- **Withdrawal**: A Creator's request to transfer earned funds to their bank account
- **FinancingGoal**: A fundraising target set by a Creator with a progress indicator
- **KYCVerification**: An identity verification record required before a Creator can withdraw funds
- **Notification**: An in-app or push alert sent to a User
- **JWT**: JSON Web Token used for stateless authentication (1-hour expiry)
- **RefreshToken**: An HttpOnly cookie-based token used to renew expired JWTs
- **S3**: AWS Simple Storage Service used for file storage with signed URLs
- **SignedURL**: A time-limited (15-minute) pre-signed AWS S3 URL for secure file access
- **VAPID**: Voluntary Application Server Identification, used for Web Push notifications
- **RabbitMQ**: Message broker used for asynchronous notification delivery
- **PWA**: Progressive Web App — installable web application with offline capabilities
- **RTL**: Right-to-left text direction, required for Arabic language support
- **RGPD**: Règlement Général sur la Protection des Données (GDPR equivalent in French law)
- **KYC**: Know Your Customer — identity verification process via Stripe Identity
- **Stripe**: Primary payment processor for one-time and recurring payments
- **PayPal**: Fallback payment processor for donations
- **SendGrid**: Email delivery service for transactional notifications
- **Socket.io**: Library for real-time bidirectional communication between Backend and Frontend
- **NativeWind**: Tailwind CSS utility classes adapted for React Native via NativeWind v4
- **ExpoRouter**: File-based routing for React Native and web using Expo Router v3
- **Lighthouse**: Google's automated tool for measuring web performance, accessibility, and PWA compliance (applicable to Expo Web build only)

---

## Requirements

### Requirement 1: User Authentication and Session Management

**User Story:** As a User (Supporter, Creator, or Admin), I want to register and log in securely, so that I can access my account and perform role-specific actions.

#### Acceptance Criteria

1. THE System SHALL support user registration with email and password, enforcing a minimum password length of 8 characters and bcrypt hashing with a cost factor of at least 12.
2. WHEN a User submits valid credentials, THE Backend SHALL issue a signed JWT with a 1-hour expiry and a RefreshToken; on native mobile THE Frontend SHALL store the RefreshToken in Expo SecureStore, and on web THE Backend SHALL store it in an HttpOnly cookie.
3. WHEN a JWT expires, THE Backend SHALL issue a new JWT upon receiving a valid RefreshToken, without requiring the User to re-enter credentials.
4. WHEN a RefreshToken is used, THE Backend SHALL invalidate the previous RefreshToken and issue a new one (token rotation).
5. IF a RefreshToken is not found or is expired, THEN THE Backend SHALL return a 401 Unauthorized response; on web THE Backend SHALL clear the HttpOnly cookie, and on native mobile THE Frontend SHALL clear the token from Expo SecureStore.
6. THE System SHALL support OAuth2 login via Google and GitHub using Expo AuthSession on native mobile and standard OAuth2 redirect on web, creating a User account on first login if none exists.
7. WHEN a User logs out, THE Backend SHALL invalidate the active RefreshToken; THE Frontend SHALL clear the token from Expo SecureStore (native) or clear the HttpOnly cookie (web).
8. THE Backend SHALL apply rate limiting of 10 login attempts per IP address per 15-minute window, returning HTTP 429 after the limit is exceeded.
9. THE Backend SHALL assign one of four roles to each User: Visitor (unauthenticated), Supporter, Creator, or Admin.
10. WHEN a User registers, THE Backend SHALL send a verification email via SendGrid containing a time-limited confirmation link valid for 24 hours.
11. IF a User attempts to log in with an unverified email, THEN THE Backend SHALL return a 403 Forbidden response with a descriptive error message.

---

### Requirement 2: Creator Profile Management

**User Story:** As a Creator, I want to manage my public profile, so that Visitors and Supporters can discover and support my work.

#### Acceptance Criteria

1. THE System SHALL provide each Creator with a unique public profile accessible at the route `/[slug]` via Expo Router v3, where slug is a URL-safe string derived from the Creator's chosen username.
2. WHEN a Visitor or Supporter accesses `/[slug]` on web, THE Frontend SHALL render the CreatorProfile screen using Expo Router's server-rendering capabilities to ensure SEO indexability; on native mobile it SHALL render as a standard React Native screen.
3. THE Creator SHALL be able to update their display name, bio (maximum 500 characters), avatar image, banner image, and social links from their dashboard settings page.
4. WHEN a Creator uploads an avatar or banner image, THE Backend SHALL store the file in S3 and return a SignedURL valid for 15 minutes for display.
5. THE CreatorProfile page SHALL display the Creator's active FinancingGoals, published Posts, shop Products, and SubscriptionTiers.
6. WHEN a Creator sets their profile to private, THE Backend SHALL return a 403 Forbidden response for all unauthenticated requests to `/[slug]`.
7. THE System SHALL generate a `sitemap.xml` entry for each public CreatorProfile to support search engine indexing.

---

### Requirement 3: Donations (Coffee)

**User Story:** As a Supporter, I want to send a one-time donation to a Creator, so that I can express appreciation for their work.

#### Acceptance Criteria

1. WHEN a Supporter initiates a donation, THE Backend SHALL create a Stripe PaymentIntent and return the client secret to the Frontend.
2. THE System SHALL accept donation amounts between 1 and 1000 units of the Creator's configured currency.
3. WHEN Stripe confirms a successful payment via webhook, THE Backend SHALL create a Donation record, a Transaction record, and trigger a Notification to the Creator.
4. IF the Stripe webhook signature validation fails, THEN THE Backend SHALL return a 400 Bad Request response and discard the event.
5. THE System SHALL support PayPal as a fallback payment method for donations, creating equivalent Donation and Transaction records upon PayPal payment confirmation.
6. WHEN a donation is completed, THE Backend SHALL send a confirmation email to the Supporter via SendGrid.
7. THE Creator SHALL be able to configure a custom "thank you" message displayed to the Supporter after a successful donation.
8. THE Backend SHALL process all Stripe webhook events idempotently, using the Stripe event ID to prevent duplicate Transaction records.
9. THE Frontend SHALL use `@stripe/stripe-react-native` on native mobile and `@stripe/stripe-js` on Expo Web to confirm payments, maintaining PCI-DSS SAQ A compliance on both platforms.

---

### Requirement 4: Shop and Product Management

**User Story:** As a Creator, I want to list and sell digital or physical products, so that Supporters can purchase my work directly.

#### Acceptance Criteria

1. THE Creator SHALL be able to create a Product with a title, description, price, product type (digital or physical), and up to 10 associated files or images.
2. WHEN a Creator uploads a product file, THE Backend SHALL store it in S3 and associate the S3 object key with the Product record.
3. WHEN a Supporter purchases a digital Product, THE Backend SHALL generate a SignedURL valid for 15 minutes and include it in the Order confirmation.
4. IF a SignedURL for a digital product download has expired, THEN THE Backend SHALL generate a new SignedURL upon the Supporter's authenticated request.
5. THE Backend SHALL create an Order record upon successful payment, linking the Supporter, the Product, and the Transaction.
6. WHEN an Order is created, THE Backend SHALL send an order confirmation email to the Supporter via SendGrid.
7. THE Creator SHALL be able to set a Product's stock quantity; WHEN stock reaches zero, THE Backend SHALL mark the Product as unavailable and prevent new Orders.
8. THE Creator SHALL be able to apply a discount code to a Product, reducing the price by a fixed amount or percentage.

---

### Requirement 5: Subscriptions and Memberships

**User Story:** As a Creator, I want to offer recurring membership tiers, so that Supporters can subscribe for ongoing access to exclusive content.

#### Acceptance Criteria

1. THE Creator SHALL be able to define up to 5 SubscriptionTiers, each with a name, description, monthly price, and list of benefits.
2. WHEN a Supporter subscribes to a SubscriptionTier, THE Backend SHALL create a Stripe recurring subscription and a Subscription record linking the Supporter to the tier.
3. WHEN Stripe processes a recurring subscription payment, THE Backend SHALL create a Transaction record and update the Subscription's renewal date.
4. WHEN a Stripe subscription payment fails, THE Backend SHALL update the Subscription status to `past_due` and send a payment failure notification to the Supporter via SendGrid.
5. WHEN a Supporter cancels a Subscription, THE Backend SHALL cancel the Stripe subscription and update the Subscription status to `cancelled`, retaining access until the end of the current billing period.
6. THE Backend SHALL process all Stripe subscription webhook events idempotently, using the Stripe event ID to prevent duplicate Transaction records.
7. WHILE a Supporter holds an active Subscription to a SubscriptionTier, THE Backend SHALL grant access to Posts restricted to that tier or below.

---

### Requirement 6: Commissions (Custom Work)

**User Story:** As a Supporter, I want to request custom work from a Creator, so that I can commission personalized content or services.

#### Acceptance Criteria

1. THE Creator SHALL be able to enable or disable commission requests from their dashboard settings.
2. WHEN a Supporter submits a commission request, THE Backend SHALL create a Commission record with status `pending` and notify the Creator.
3. THE Creator SHALL be able to transition a Commission through the following statuses in order: `pending` → `accepted` → `in_progress` → `delivered` → `completed`.
4. IF a Creator rejects a commission request, THEN THE Backend SHALL update the Commission status to `rejected` and notify the Supporter.
5. THE System SHALL provide a messaging interface within each Commission, allowing the Creator and Supporter to exchange messages.
6. WHEN a Commission reaches `delivered` status, THE Backend SHALL notify the Supporter to review and approve the delivery.
7. THE Creator SHALL be able to set a commission price and require upfront payment before transitioning to `in_progress`.
8. WHEN a commission payment is confirmed by Stripe, THE Backend SHALL create a Transaction record and transition the Commission to `in_progress`.

---

### Requirement 7: Posts and Publications

**User Story:** As a Creator, I want to publish posts with configurable visibility, so that I can share content with my audience and reward subscribers.

#### Acceptance Criteria

1. THE Creator SHALL be able to create a Post with a title, body (rich text), optional media attachments, and a visibility setting of `public`, `supporters_only`, or a specific SubscriptionTier.
2. WHEN a Visitor requests a Post with visibility `supporters_only` or tier-restricted, THE Backend SHALL return a 403 Forbidden response with a description of the required access level.
3. WHILE a Supporter holds an active Subscription to the required SubscriptionTier, THE Backend SHALL return the full Post content.
4. THE Creator SHALL be able to attach a micro-donation prompt to a Post, allowing Supporters to send a donation directly from the Post page.
5. WHEN a Creator publishes a Post, THE Backend SHALL enqueue a notification job in RabbitMQ to alert all active Subscribers of the new Post.
6. THE Creator SHALL be able to schedule a Post for future publication by specifying a publish date and time.
7. WHEN the scheduled publish time is reached, THE Worker SHALL update the Post status to `published` and enqueue the subscriber notification job.

---

### Requirement 8: Real-Time Creator Dashboard

**User Story:** As a Creator, I want to see live statistics on my dashboard, so that I can monitor donations, subscriptions, and visitor activity in real time.

#### Acceptance Criteria

1. WHEN a Creator opens the dashboard, THE Frontend SHALL establish a Socket.io connection authenticated with the Creator's JWT using `socket.io-client`, compatible with both Expo native and Expo Web.
2. WHEN a new Donation, Order, or Subscription is created for a Creator, THE Backend SHALL emit a Socket.io event to the Creator's authenticated socket room.
3. THE Dashboard SHALL display the following live-updating metrics: total earnings (today, this month, all time), active subscriber count, recent donations list, and current page visitor count.
4. THE Backend SHALL cache dashboard aggregate statistics in Redis with a TTL of 60 seconds to reduce database query load.
5. WHEN the Redis cache for a Creator's statistics expires or is invalidated, THE Backend SHALL recompute the statistics from PostgreSQL and repopulate the cache.
6. THE Dashboard SHALL display a real-time chart of donations received over the past 30 days, updated via Socket.io events.
7. IF a Socket.io connection is lost, THEN THE Frontend SHALL attempt automatic reconnection with exponential backoff, up to 5 retries.

---

### Requirement 9: Notifications

**User Story:** As a User, I want to receive timely notifications about activity relevant to me, so that I can stay informed without manually checking the platform.

#### Acceptance Criteria

1. THE Backend SHALL create a Notification record for each of the following events: new Donation received, new Subscription started, new Order placed, Commission status change, new Post published (for Subscribers), and payment failure.
2. WHEN a notification event is triggered, THE Backend SHALL publish a message to the RabbitMQ notification queue.
3. WHEN THE Worker consumes a notification message, THE Worker SHALL send an email via SendGrid and, if the User has granted push permission, a push notification via `expo-notifications` (native) or Web Push via VAPID (Expo Web).
4. THE Frontend SHALL request push notification permission from the User; on native it SHALL register an Expo push token with THE Backend, and on web it SHALL register a VAPID subscription with THE Backend.
5. THE System SHALL support notification preference settings, allowing each User to enable or disable email and push notifications per event type.
6. WHEN a User opens the notification panel, THE Frontend SHALL mark all visible Notification records as read via a Backend API call.
7. THE Backend SHALL retain Notification records for a maximum of 90 days, after which THE Worker SHALL delete expired records in a scheduled cleanup job.

---

### Requirement 10: Withdrawals and KYC Verification

**User Story:** As a Creator, I want to withdraw my earnings to my bank account, so that I can receive the money I have earned on the platform.

#### Acceptance Criteria

1. THE Creator SHALL be able to submit a Withdrawal request specifying an amount and a destination IBAN.
2. BEFORE processing a Withdrawal, THE Backend SHALL verify that the Creator has a completed KYCVerification record with status `approved`.
3. IF a Creator submits a Withdrawal request without an approved KYCVerification, THEN THE Backend SHALL return a 403 Forbidden response with instructions to complete KYC.
4. THE System SHALL initiate KYC verification via Stripe Identity, collecting government-issued ID and a selfie from the Creator.
5. WHEN Stripe Identity returns a verification result, THE Backend SHALL update the KYCVerification record status to `approved` or `rejected` accordingly.
6. THE Backend SHALL validate that the requested Withdrawal amount does not exceed the Creator's available balance (total earnings minus pending withdrawals and platform fees).
7. WHEN a Withdrawal request is approved by an Admin, THE Backend SHALL initiate a Stripe payout to the Creator's registered bank account.
8. THE Backend SHALL apply a platform fee of a configurable percentage (default 5%) to each Withdrawal, recording the fee in the Transaction record.
9. WHEN a Withdrawal is processed, THE Backend SHALL send a confirmation email to the Creator via SendGrid.

---

### Requirement 11: Admin Panel

**User Story:** As an Admin, I want to manage users, moderate content, and oversee withdrawals, so that I can maintain platform integrity and compliance.

#### Acceptance Criteria

1. THE Admin SHALL be able to view a paginated list of all Users, filterable by role, registration date, and account status.
2. THE Admin SHALL be able to suspend or reactivate a User account; WHEN a User is suspended, THE Backend SHALL invalidate all active RefreshTokens for that User.
3. THE Admin SHALL be able to remove any Post or Product that violates platform policies.
4. THE Admin SHALL be able to approve or reject pending Withdrawal requests from the withdrawal queue.
5. THE Admin panel SHALL display platform-wide statistics: total registered users, total transactions volume (daily, monthly), active subscriptions count, and pending withdrawal total.
6. THE Backend SHALL restrict all `/admin/*` API routes to Users with the Admin role, returning 403 Forbidden for all other roles.
7. THE Admin SHALL be able to export a CSV report of Transactions for a specified date range.

---

### Requirement 12: Internationalization (i18n)

**User Story:** As a User, I want to use the platform in my preferred language, so that I can interact with it comfortably.

#### Acceptance Criteria

1. THE Frontend SHALL support three languages: French (fr), English (en), and Arabic (ar) using `i18n-js` or `expo-localization` with a compatible i18n library.
2. WHEN the User's device locale is detected as Arabic, THE Frontend SHALL apply RTL (right-to-left) layout direction to all UI components using React Native's `I18nManager.forceRTL`.
3. THE Frontend SHALL allow the User to manually switch the active language from a language selector in the navigation header.
4. WHEN the language is switched, THE Frontend SHALL persist the selected locale in Expo AsyncStorage (native) or a cookie (web) and apply it on subsequent app launches without requiring a restart.
5. THE Frontend SHALL provide translated strings for all UI labels, error messages, and notification content in all three supported languages.
6. WHERE a translation string is missing for the active locale, THE Frontend SHALL fall back to the English (en) string.

---

### Requirement 13: Mobile App and Web Installability

**User Story:** As a mobile User, I want to install the platform on my phone and use it offline, so that I can access content without a browser tab.

#### Acceptance Criteria

1. THE Frontend SHALL be runnable on iOS and Android via Expo Go during development and as a standalone app via EAS Build for production distribution.
2. THE Expo Web build SHALL include a valid `manifest.json` with app name, icons (192×192 and 512×512 PNG), theme color, background color, and `display: standalone` to support browser-based installation as a PWA.
3. THE Expo Web build SHALL register a service worker that caches the application shell, static assets, and the last-visited creator profile screen for offline access.
4. WHEN the User visits the platform on a supported mobile browser via Expo Web and meets the PWA installability criteria, THE Frontend SHALL display a browser install prompt.
5. WHEN the device is offline, THE Frontend SHALL display a cached version of the last-visited screen and show an offline indicator banner on both native and web.
6. WHEN the device reconnects to the network, THE Frontend SHALL automatically refresh stale cached content in the background using a stale-while-revalidate strategy on Expo Web.
7. THE native app SHALL use `expo-notifications` for push notifications on iOS and Android, and THE Expo Web build SHALL use the Web Push API (VAPID) for browser push notifications.
8. THE Expo Web build SHALL achieve a Lighthouse PWA score of 100 and an overall Lighthouse performance score above 90 on mobile.

---

### Requirement 14: Security and Compliance

**User Story:** As a platform operator, I want the system to enforce security best practices and RGPD compliance, so that user data is protected and the platform meets legal obligations.

#### Acceptance Criteria

1. THE Backend SHALL enforce HTTPS with TLS 1.3 for all API and Frontend traffic via the Nginx reverse proxy.
2. THE Backend SHALL encrypt all sensitive data at rest using AES-256 encryption in PostgreSQL.
3. THE Backend SHALL set the following HTTP security headers on all responses: `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, and `Referrer-Policy`.
4. THE System SHALL comply with RGPD by providing a User data export endpoint that returns all personal data associated with a User account in JSON format.
5. THE System SHALL comply with RGPD by providing a User account deletion endpoint that permanently removes all personal data, anonymizing associated Transaction records.
6. THE Backend SHALL validate all incoming API request bodies using Zod schemas, returning a 422 Unprocessable Entity response with field-level error details for invalid input.
7. THE Backend SHALL store S3 file objects in a private bucket, accessible only via time-limited SignedURLs, never via public URLs.
8. THE Backend SHALL apply CORS restrictions, allowing requests only from the configured Frontend origin.

---

### Requirement 15: Infrastructure and Deployment

**User Story:** As a platform operator, I want the system to be containerized and deployable via CI/CD, so that releases are reliable and the platform is easy to operate.

#### Acceptance Criteria

1. THE System SHALL provide a `docker-compose.yml` defining the following services: `nginx`, `frontend`, `backend`, `postgres`, `redis`, `rabbitmq`, and `worker`.
2. THE System SHALL provide a `.env.example` file listing all required environment variables with placeholder values and inline comments.
3. THE System SHALL provide a GitHub Actions workflow that executes the following stages in order: lint → Jest unit tests → Docker image build (backend/worker) → Expo Web build → deploy to VPS; native app builds SHALL be handled separately via EAS Build.
4. THE Backend SHALL respond to all API requests within 2 seconds under a load of 500 concurrent users.
5. THE System SHALL target a 99.5% monthly uptime SLA, supported by Nginx health checks and Docker container restart policies.
6. THE Backend SHALL expose a `/health` endpoint returning HTTP 200 with service status for `postgres`, `redis`, and `rabbitmq` connectivity.
7. THE System SHALL provide database migration files using Sequelize, enabling reproducible schema creation and rollback.
8. THE System SHALL provide database seeder files populating initial data including at least one Admin user, sample Creator profiles, and sample Products.

---

### Requirement 17: Cross-Platform Frontend (React Native + Expo)

**User Story:** As a developer, I want a single unified codebase that runs on iOS, Android, and web browser, so that I can maintain one app instead of two separate projects.

#### Acceptance Criteria

1. THE Frontend SHALL be built with React Native + Expo SDK 51 using Expo Router v3 for file-based navigation, targeting iOS, Android, and web from a single codebase.
2. THE Frontend SHALL use NativeWind v4 for styling, applying Tailwind CSS utility classes to React Native components across all platforms.
3. THE Frontend SHALL use platform-specific file extensions (`.native.tsx`, `.web.tsx`) where native and web implementations diverge (e.g., file pickers, payment sheets, push notification registration).
4. WHEN running on native mobile, THE Frontend SHALL use `expo-image-picker` for media selection and `expo-document-picker` for file uploads.
5. WHEN running on Expo Web, THE Frontend SHALL use standard HTML `<input type="file">` elements for file selection, wrapped in a platform-aware abstraction.
6. THE Frontend navigation SHALL use Expo Router v3 tab-based navigation for the main app sections and stack navigation for detail screens, consistent across native and web.
7. THE Frontend SHALL use `expo-secure-store` for sensitive token storage on native and `js-cookie` or equivalent for web session management.
8. THE Frontend SHALL be testable on physical devices and simulators via Expo Go during development without requiring a native build.
9. FOR ALL screens, the layout SHALL adapt responsively between mobile (single-column) and web (multi-column) using NativeWind responsive breakpoints.

---

### Requirement 18: File Storage and Media

**User Story:** As a Creator, I want to upload images and files securely, so that my content is stored reliably and delivered efficiently to Supporters.

#### Acceptance Criteria

1. THE Backend SHALL accept file uploads for avatars, banners, post media, and product files via multipart form data, enforcing a maximum file size of 50 MB per file.
2. WHEN a file is uploaded, THE Backend SHALL validate the MIME type against an allowlist (images: `image/jpeg`, `image/png`, `image/webp`, `image/gif`; documents: `application/pdf`; archives: `application/zip`).
3. IF an uploaded file's MIME type is not in the allowlist, THEN THE Backend SHALL return a 415 Unsupported Media Type response and discard the file.
4. THE Backend SHALL store all uploaded files in a private S3 bucket, organizing objects by entity type and Creator ID (e.g., `avatars/{creatorId}/{filename}`).
5. WHEN a Supporter requests access to a purchased digital product file, THE Backend SHALL verify the Order record before generating a SignedURL.
6. THE Backend SHALL generate SignedURLs with a 15-minute expiry for all S3 object access.
7. FOR ALL valid file upload and download cycles, uploading a file and then requesting its SignedURL SHALL return a URL that resolves to the original file content (round-trip property).
