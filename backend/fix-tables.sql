-- Fix Orders table - add missing columns
ALTER TABLE "Orders" ADD COLUMN IF NOT EXISTS "shippingAddress" JSONB;
ALTER TABLE "Orders" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP DEFAULT NOW();

-- Fix Withdrawals table - rename iban to ibanEncrypted (model uses ibanEncrypted)
ALTER TABLE "Withdrawals" RENAME COLUMN iban TO "ibanEncrypted";

SELECT 'Tables fixed successfully' as result;
