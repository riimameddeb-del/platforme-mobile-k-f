// Migration script - creates all tables using Sequelize sync
const { Sequelize, DataTypes } = require('sequelize');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://kofi:kofi_password@postgres:5432/kofi_db';

const sequelize = new Sequelize(DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
});

// Inline minimal model definitions to create tables
async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL');

    // Create tables in dependency order using raw SQL
    const tables = [
      `CREATE TABLE IF NOT EXISTS "Users" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL UNIQUE,
        "passwordHash" VARCHAR(255),
        role VARCHAR(20) NOT NULL DEFAULT 'supporter',
        "emailVerified" BOOLEAN DEFAULT false,
        "verificationToken" VARCHAR(255),
        "verificationExpiry" TIMESTAMP,
        "oauthProvider" VARCHAR(50),
        "oauthId" VARCHAR(255),
        locale VARCHAR(5) DEFAULT 'en',
        "notifEmail" BOOLEAN DEFAULT true,
        "notifPush" BOOLEAN DEFAULT true,
        suspended BOOLEAN DEFAULT false,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "deletedAt" TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS "CreatorProfiles" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "userId" UUID NOT NULL REFERENCES "Users"(id),
        slug VARCHAR(255) NOT NULL UNIQUE,
        "displayName" VARCHAR(255),
        bio TEXT,
        "avatarS3Key" VARCHAR(500),
        "bannerS3Key" VARCHAR(500),
        "socialLinks" JSONB DEFAULT '{}',
        "isPrivate" BOOLEAN DEFAULT false,
        "commissionsEnabled" BOOLEAN DEFAULT true,
        currency VARCHAR(10) DEFAULT 'EUR',
        "thankYouMessage" TEXT,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "SubscriptionTiers" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "creatorId" UUID NOT NULL REFERENCES "CreatorProfiles"(id),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        "monthlyPrice" DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'EUR',
        benefits JSONB DEFAULT '[]',
        "stripePriceId" VARCHAR(255) UNIQUE,
        "sortOrder" INTEGER DEFAULT 0,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "Transactions" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "userId" UUID NOT NULL REFERENCES "Users"(id),
        type VARCHAR(50) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        "platformFee" DECIMAL(10,2) DEFAULT 0,
        currency VARCHAR(10) DEFAULT 'EUR',
        "stripeEventId" VARCHAR(255) UNIQUE,
        status VARCHAR(50) DEFAULT 'pending',
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "Posts" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "creatorId" UUID NOT NULL REFERENCES "CreatorProfiles"(id),
        title VARCHAR(500) NOT NULL,
        body TEXT NOT NULL,
        "mediaS3Keys" JSONB DEFAULT '[]',
        visibility VARCHAR(50) DEFAULT 'public',
        "requiredTierId" UUID REFERENCES "SubscriptionTiers"(id),
        status VARCHAR(50) DEFAULT 'draft',
        "scheduledAt" TIMESTAMP,
        "publishedAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "deletedAt" TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS "Donations" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "supporterId" UUID NOT NULL REFERENCES "Users"(id),
        "creatorId" UUID NOT NULL REFERENCES "CreatorProfiles"(id),
        "transactionId" UUID REFERENCES "Transactions"(id),
        amount DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'EUR',
        "stripePaymentIntentId" VARCHAR(255) UNIQUE,
        "paypalOrderId" VARCHAR(255) UNIQUE,
        provider VARCHAR(20) DEFAULT 'stripe',
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "Products" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "creatorId" UUID NOT NULL REFERENCES "CreatorProfiles"(id),
        title VARCHAR(500) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'EUR',
        type VARCHAR(20) DEFAULT 'digital',
        "fileS3Keys" JSONB DEFAULT '[]',
        stock INTEGER DEFAULT 0,
        available BOOLEAN DEFAULT true,
        "discountCode" VARCHAR(100),
        "discountValue" DECIMAL(10,2),
        "discountType" VARCHAR(20),
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "deletedAt" TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS "Orders" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "supporterId" UUID NOT NULL REFERENCES "Users"(id),
        "productId" UUID NOT NULL REFERENCES "Products"(id),
        "transactionId" UUID REFERENCES "Transactions"(id),
        amount DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'EUR',
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "Subscriptions" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "supporterId" UUID NOT NULL REFERENCES "Users"(id),
        "tierId" UUID NOT NULL REFERENCES "SubscriptionTiers"(id),
        "stripeSubscriptionId" VARCHAR(255) UNIQUE,
        status VARCHAR(50) DEFAULT 'active',
        "currentPeriodEnd" TIMESTAMP,
        "cancelledAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "Commissions" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "supporterId" UUID NOT NULL REFERENCES "Users"(id),
        "creatorId" UUID NOT NULL REFERENCES "CreatorProfiles"(id),
        "transactionId" UUID REFERENCES "Transactions"(id),
        description TEXT,
        price DECIMAL(10,2),
        currency VARCHAR(10) DEFAULT 'EUR',
        status VARCHAR(50) DEFAULT 'pending',
        "paymentRequired" BOOLEAN DEFAULT false,
        "stripePaymentIntentId" VARCHAR(255),
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "CommissionMessages" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "commissionId" UUID NOT NULL REFERENCES "Commissions"(id),
        "senderId" UUID NOT NULL REFERENCES "Users"(id),
        content TEXT NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "Notifications" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "userId" UUID NOT NULL REFERENCES "Users"(id),
        type VARCHAR(50) NOT NULL,
        title VARCHAR(500) NOT NULL,
        body TEXT NOT NULL,
        read BOOLEAN DEFAULT false,
        metadata JSONB DEFAULT '{}',
        "expiresAt" TIMESTAMP NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "Withdrawals" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "creatorId" UUID NOT NULL REFERENCES "Users"(id),
        "transactionId" UUID REFERENCES "Transactions"(id),
        amount DECIMAL(10,2) NOT NULL,
        "platformFee" DECIMAL(10,2) DEFAULT 0,
        currency VARCHAR(10) DEFAULT 'EUR',
        iban VARCHAR(255),
        status VARCHAR(50) DEFAULT 'pending',
        "stripePayoutId" VARCHAR(255),
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "FinancingGoals" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "creatorId" UUID NOT NULL REFERENCES "CreatorProfiles"(id),
        title VARCHAR(500) NOT NULL,
        description TEXT,
        "targetAmount" DECIMAL(10,2) NOT NULL,
        "currentAmount" DECIMAL(10,2) DEFAULT 0,
        currency VARCHAR(10) DEFAULT 'EUR',
        active BOOLEAN DEFAULT true,
        deadline TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "KYCVerifications" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "creatorId" UUID NOT NULL REFERENCES "Users"(id),
        "stripeVerificationSessionId" VARCHAR(255) UNIQUE,
        status VARCHAR(50) DEFAULT 'pending',
        "rejectionReason" TEXT,
        "verifiedAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS "PushSubscriptions" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "userId" UUID NOT NULL REFERENCES "Users"(id),
        platform VARCHAR(20) NOT NULL,
        token TEXT,
        "vapidSubscription" JSONB,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )`,
    ];

    for (const sql of tables) {
      const tableName = sql.match(/CREATE TABLE IF NOT EXISTS "(\w+)"/)[1];
      await sequelize.query(sql);
      console.log(`✓ ${tableName}`);
    }

    console.log('\nAll tables created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  }
}

migrate();
