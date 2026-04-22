# Testing Guide - Ko-Fi Creator Platform

## Overview

The Ko-Fi Creator Platform uses a comprehensive testing strategy combining:
- **Unit tests** for individual functions and components
- **Integration tests** for API endpoints and workflows
- **Property-based tests** for correctness properties
- **E2E tests** for critical user flows

## Running Tests

### All Tests
```bash
make test
```

### Backend Tests
```bash
cd backend
npm run test                    # Run all tests
npm run test:watch            # Watch mode
npm run test:coverage         # With coverage report
npm run test:properties       # Property-based tests only
```

### Frontend Tests
```bash
cd frontend
npm run test                   # Run all tests
npm run test:watch           # Watch mode
npm run test:coverage        # With coverage report
```

### Worker Tests
```bash
cd worker
npm run test                  # Run all tests
npm run test:watch          # Watch mode
```

## Test Structure

### Backend Tests
```
backend/tests/
├── auth.service.spec.ts           # Auth service tests + P1, P2, P3
├── creator.service.spec.ts        # Creator profile tests
├── donation.service.spec.ts       # Donation tests + P4
├── webhook.service.spec.ts        # Webhook idempotency + P5
├── file.service.spec.ts           # File upload/download + P6
├── product.service.spec.ts        # Product tests + P7
├── post.service.spec.ts           # Post access control + P8
├── commission.service.spec.ts     # Commission state machine + P9
├── withdrawal.service.spec.ts     # Withdrawal balance + P11
├── validation.middleware.spec.ts  # Zod validation + P12
├── rateLimiter.spec.ts            # Rate limiting + P3
└── integration/
    ├── auth.integration.spec.ts
    ├── donations.integration.spec.ts
    ├── subscriptions.integration.spec.ts
    └── shop.integration.spec.ts
```

### Frontend Tests
```
frontend/__tests__/
├── hooks/
│   └── useAuth.test.ts
├── components/
│   ├── DonationForm.test.tsx
│   ├── PaymentSheet.test.tsx
│   └── SubscriptionTierCard.test.tsx
└── screens/
    ├── login.test.tsx
    └── dashboard.test.tsx
```

### Worker Tests
```
worker/tests/
├── notification.worker.spec.ts    # Notification cleanup + P10
├── scheduler.spec.ts
└── consumers/
    ├── notification.consumer.spec.ts
    └── postPublished.consumer.spec.ts
```

## Property-Based Tests

Property-based tests use `fast-check` to verify correctness properties across a wide range of inputs.

### Running Property Tests
```bash
cd backend
npm run test:properties
```

### Properties Tested

| Property | File | Validates |
|----------|------|-----------|
| P1: Password length validation | auth.service.spec.ts | Min 8 chars enforced |
| P2: Refresh token rotation | auth.service.spec.ts | Old token invalidated |
| P3: Login rate limiting | rateLimiter.spec.ts | 10 attempts/15min per IP |
| P4: Donation amount bounds | donation.service.spec.ts | [1, 1000] range |
| P5: Stripe webhook idempotency | webhook.service.spec.ts | Single transaction per event |
| P6: S3 file round-trip | file.service.spec.ts | Upload/download integrity |
| P7: Product stock exhaustion | product.service.spec.ts | Stock reaches 0 → unavailable |
| P8: Subscription tier access | post.service.spec.ts | Tier-based access control |
| P9: Commission state machine | commission.service.spec.ts | Valid transitions only |
| P10: Notification cleanup | notification.worker.spec.ts | 90-day expiry enforced |
| P11: Withdrawal balance check | withdrawal.service.spec.ts | Amount ≤ available balance |
| P12: Zod validation | validation.middleware.spec.ts | 422 on invalid input |

## Integration Testing

### Setup Test Database
```bash
cd backend
npm run migrate:test
npm run seed:test
```

### Run Integration Tests
```bash
cd backend
npm run test:integration
```

### Example Integration Test
```typescript
describe("Donation Flow", () => {
  it("should create donation and transaction", async () => {
    // 1. Create payment intent
    const intentRes = await api.post("/donations/intent", {
      creatorId: creator.id,
      amount: 50,
      currency: "EUR",
    });

    // 2. Simulate Stripe webhook
    await api.post("/donations/webhook/stripe", {
      type: "payment_intent.succeeded",
      data: { object: { id: intentRes.data.clientSecret } },
    });

    // 3. Verify donation and transaction created
    const donation = await Donation.findOne({ where: { stripePaymentIntentId: ... } });
    expect(donation).toBeDefined();
    expect(donation.amount).toBe(50);
  });
});
```

## Coverage Requirements

### Minimum Coverage Thresholds
- **Backend**: 80% line coverage
- **Frontend**: 70% line coverage
- **Worker**: 75% line coverage

### Generate Coverage Report
```bash
# Backend
cd backend
npm run test:coverage
open coverage/lcov-report/index.html

# Frontend
cd frontend
npm run test:coverage
open coverage/lcov-report/index.html
```

## Mocking

### API Mocking
```typescript
import { getApi } from "../lib/api";

jest.mock("../lib/api", () => ({
  getApi: jest.fn(() => ({
    get: jest.fn(() => Promise.resolve({ data: {} })),
    post: jest.fn(() => Promise.resolve({ data: {} })),
  })),
}));
```

### Database Mocking
```typescript
import { User } from "../models";

jest.mock("../models", () => ({
  User: {
    findByPk: jest.fn(),
    create: jest.fn(),
  },
}));
```

### Socket.io Mocking
```typescript
jest.mock("socket.io-client", () => {
  return jest.fn(() => ({
    on: jest.fn(),
    off: jest.fn(),
    emit: jest.fn(),
    disconnect: jest.fn(),
  }));
});
```

## Debugging Tests

### Run Single Test File
```bash
npm run test -- auth.service.spec.ts
```

### Run Tests Matching Pattern
```bash
npm run test -- --testNamePattern="password"
```

### Debug Mode
```bash
node --inspect-brk node_modules/.bin/jest --runInBand
```

## CI/CD Testing

Tests run automatically on:
- Every push to `main` or `develop`
- Every pull request

### GitHub Actions Workflow
See `.github/workflows/ci.yml` for the complete CI/CD pipeline.

### Test Results
- Coverage reports uploaded to Codecov
- Failed tests block merges to main
- All tests must pass before deployment

## Performance Testing

### Load Testing
```bash
# Using Apache Bench
ab -n 1000 -c 100 http://localhost:3000/api/v1/health

# Using wrk
wrk -t4 -c100 -d30s http://localhost:3000/api/v1/health
```

### Database Query Performance
```bash
# Enable query logging
DEBUG=sequelize:* npm run test
```

## Best Practices

1. **Test behavior, not implementation**
   - Focus on what the code does, not how it does it
   - Avoid testing private methods

2. **Use descriptive test names**
   ```typescript
   // Good
   it("should reject donation amount less than 1", () => {})
   
   // Bad
   it("validates amount", () => {})
   ```

3. **Keep tests isolated**
   - Each test should be independent
   - Use beforeEach/afterEach for setup/teardown

4. **Mock external dependencies**
   - Mock API calls, database, file system
   - Test only the unit under test

5. **Use property-based tests for edge cases**
   - Test with random inputs
   - Verify properties hold across all inputs

## Troubleshooting

### Tests Timeout
```bash
# Increase timeout
npm run test -- --testTimeout=10000
```

### Database Connection Issues
```bash
# Check database is running
docker exec ko-fi-postgres psql -U kofi -d kofi_db -c "SELECT 1"

# Reset test database
npm run migrate:test:reset
```

### Module Not Found
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Resources

- [Jest Documentation](https://jestjs.io/)
- [React Native Testing Library](https://testing-library.com/react-native)
- [fast-check Documentation](https://github.com/dubzzz/fast-check)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
