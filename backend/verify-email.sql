UPDATE "Users" SET "emailVerified" = true WHERE email = 'newuser@example.com';
SELECT email, "emailVerified", role FROM "Users";
