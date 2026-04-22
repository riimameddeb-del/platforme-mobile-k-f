-- Fix demo user passwords with proper bcrypt hash for "password123"
UPDATE "Users" 
SET "passwordHash" = '$2b$12$VrjVcyfuDyNGOXRd7rkuG.GDkSPvWvW39aGFrw137aa9VkUu9Gg5W',
    "emailVerified" = true
WHERE email IN ('marie@kofi.demo', 'jean@kofi.demo');

-- Link the creator profile to the actual marie user ID
UPDATE "CreatorProfiles" 
SET "userId" = (SELECT id FROM "Users" WHERE email = 'marie@kofi.demo')
WHERE slug = 'marie-art';

-- Update posts/products to use the actual creator profile ID
UPDATE "Posts" SET "creatorId" = (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art')
WHERE "creatorId" = 'cccccccc-0000-0000-0000-000000000003';

UPDATE "Products" SET "creatorId" = (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art')
WHERE "creatorId" = 'cccccccc-0000-0000-0000-000000000003';

UPDATE "SubscriptionTiers" SET "creatorId" = (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art')
WHERE "creatorId" = 'cccccccc-0000-0000-0000-000000000003';

SELECT email, "emailVerified", role FROM "Users" WHERE email LIKE '%kofi.demo%';
SELECT slug, "displayName" FROM "CreatorProfiles" WHERE slug = 'marie-art';
