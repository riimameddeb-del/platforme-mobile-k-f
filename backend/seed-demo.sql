-- ============================================================
-- DEMO DATA — Ko-Fi Creator Platform
-- ============================================================

-- 1. Creator user (auto-verified)
INSERT INTO "Users" (id, email, "passwordHash", role, "emailVerified", locale, "notifEmail", "notifPush", suspended, "createdAt", "updatedAt")
VALUES (
  'aaaaaaaa-0000-0000-0000-000000000001',
  'marie@kofi.demo',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGniMnMnMnMnMnMnMnMnMnMnMnM',
  'creator',
  true,
  'fr',
  true,
  true,
  false,
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 2. Supporter user
INSERT INTO "Users" (id, email, "passwordHash", role, "emailVerified", locale, "notifEmail", "notifPush", suspended, "createdAt", "updatedAt")
VALUES (
  'bbbbbbbb-0000-0000-0000-000000000002',
  'jean@kofi.demo',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGniMnMnMnMnMnMnMnMnMnMnMnM',
  'supporter',
  true,
  'fr',
  true,
  true,
  false,
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 3. Creator profile for marie
INSERT INTO "CreatorProfiles" (id, "userId", slug, "displayName", bio, "isPrivate", "commissionsEnabled", currency, "thankYouMessage", "createdAt", "updatedAt")
VALUES (
  'cccccccc-0000-0000-0000-000000000003',
  'aaaaaaaa-0000-0000-0000-000000000001',
  'marie-art',
  'Marie Dupont 🎨',
  'Illustratrice freelance passionnée par l''art numérique et la bande dessinée. Je crée des illustrations pour des livres, jeux vidéo et marques. Votre soutien m''aide à continuer à créer !',
  false,
  true,
  'EUR',
  'Merci infiniment pour votre café ! ☕ Votre soutien me touche vraiment et m''aide à continuer à créer. Je vous envoie plein de bonnes ondes créatives ! 🎨',
  NOW(),
  NOW()
) ON CONFLICT DO NOTHING;

-- 4. Subscription tiers
INSERT INTO "SubscriptionTiers" (id, "creatorId", name, description, "monthlyPrice", currency, benefits, "sortOrder", "createdAt", "updatedAt")
VALUES
(
  'dddddddd-0000-0000-0000-000000000004',
  'cccccccc-0000-0000-0000-000000000003',
  '☕ Café',
  'Soutenez mon travail avec un café mensuel',
  3.00,
  'EUR',
  '["Accès aux posts publics", "Votre nom dans les remerciements", "Newsletter mensuelle"]',
  1,
  NOW(),
  NOW()
),
(
  'eeeeeeee-0000-0000-0000-000000000005',
  'cccccccc-0000-0000-0000-000000000003',
  '🎨 Artiste',
  'Accès à mon processus créatif complet',
  8.00,
  'EUR',
  '["Tout du niveau Café", "Accès aux posts exclusifs", "Tutoriels en avant-première", "Fichiers sources téléchargeables"]',
  2,
  NOW(),
  NOW()
),
(
  'ffffffff-0000-0000-0000-000000000006',
  'cccccccc-0000-0000-0000-000000000003',
  '⭐ Mécène',
  'Le soutien ultime pour les vrais fans',
  15.00,
  'EUR',
  '["Tout du niveau Artiste", "Illustration personnalisée par mois", "Accès Discord privé", "Mention dans mes œuvres"]',
  3,
  NOW(),
  NOW()
)
ON CONFLICT DO NOTHING;

-- 5. Posts
INSERT INTO "Posts" (id, "creatorId", title, body, "mediaS3Keys", visibility, status, "publishedAt", "createdAt", "updatedAt")
VALUES
(
  '11111111-0000-0000-0000-000000000011',
  'cccccccc-0000-0000-0000-000000000003',
  'Mon nouveau projet : Série "Lumières de Paris" 🗼',
  'Bonjour à tous ! Je suis tellement excitée de vous partager mon nouveau projet. Après 3 mois de travail intensif, je commence une série d''illustrations sur les lumières de Paris la nuit. Chaque illustration capture un quartier différent avec ma technique aquarelle numérique. La première illustration — Montmartre au crépuscule — est presque terminée. Je vous partagerai le processus complet la semaine prochaine !',
  '[]',
  'public',
  'published',
  NOW() - INTERVAL '2 days',
  NOW() - INTERVAL '2 days',
  NOW() - INTERVAL '2 days'
),
(
  '22222222-0000-0000-0000-000000000022',
  'cccccccc-0000-0000-0000-000000000003',
  '🔒 Tutoriel exclusif : Technique aquarelle numérique',
  'Dans ce tutoriel exclusif réservé aux membres, je vous explique pas à pas ma technique pour créer des effets aquarelle réalistes en numérique. Vous apprendrez : les brushes que j''utilise, ma palette de couleurs secrète, et comment créer des textures authentiques.',
  '[]',
  'supporters_only',
  'published',
  NOW() - INTERVAL '5 days',
  NOW() - INTERVAL '5 days',
  NOW() - INTERVAL '5 days'
),
(
  '33333333-0000-0000-0000-000000000033',
  'cccccccc-0000-0000-0000-000000000003',
  'Merci pour les 100 supporters ! 🎉',
  'Je n''arrive pas à y croire... 100 personnes me soutiennent sur Ko-fi ! Quand j''ai commencé il y a 8 mois, je ne pensais pas que mon travail toucherait autant de personnes. Merci du fond du cœur à chacun d''entre vous. Pour fêter ça, je prépare une illustration spéciale que j''offrirai à tous mes supporters actuels !',
  '[]',
  'public',
  'published',
  NOW() - INTERVAL '10 days',
  NOW() - INTERVAL '10 days',
  NOW() - INTERVAL '10 days'
)
ON CONFLICT DO NOTHING;

-- 6. Products
INSERT INTO "Products" (id, "creatorId", title, description, price, currency, type, "fileS3Keys", stock, available, "createdAt", "updatedAt")
VALUES
(
  '44444444-0000-0000-0000-000000000044',
  'cccccccc-0000-0000-0000-000000000003',
  'Pack Brushes Aquarelle Numérique',
  'Mon pack de 47 brushes aquarelle pour Procreate et Photoshop. Ces brushes sont le résultat de 2 ans de développement et sont utilisés dans toutes mes illustrations. Compatibles Procreate 5+, Photoshop CC 2020+.',
  12.00,
  'EUR',
  'digital',
  '[]',
  999,
  true,
  NOW(),
  NOW()
),
(
  '55555555-0000-0000-0000-000000000055',
  'cccccccc-0000-0000-0000-000000000003',
  'Print "Montmartre au Crépuscule" A3',
  'Impression haute qualité de mon illustration Montmartre au Crépuscule. Format A3 (29.7 x 42 cm), papier Fine Art 300g, impression giclée. Signé et numéroté. Livraison sous tube protecteur.',
  35.00,
  'EUR',
  'physical',
  '[]',
  50,
  true,
  NOW(),
  NOW()
),
(
  '66666666-0000-0000-0000-000000000066',
  'cccccccc-0000-0000-0000-000000000003',
  'Cours en ligne : Illustration Numérique Débutant',
  '6 heures de cours vidéo pour apprendre l''illustration numérique de zéro. Inclus : accès à vie, mises à jour gratuites, fichiers d''exercices, certificat de completion.',
  49.00,
  'EUR',
  'digital',
  '[]',
  999,
  true,
  NOW(),
  NOW()
)
ON CONFLICT DO NOTHING;

-- 7. Sample donations (transactions + donations)
INSERT INTO "Transactions" (id, "userId", type, amount, "platformFee", currency, status, "createdAt")
VALUES
  ('77777777-0000-0000-0000-000000000077', 'bbbbbbbb-0000-0000-0000-000000000002', 'donation', 5.00, 0.25, 'EUR', 'completed', NOW() - INTERVAL '1 day'),
  ('88888888-0000-0000-0000-000000000088', 'bbbbbbbb-0000-0000-0000-000000000002', 'donation', 3.00, 0.15, 'EUR', 'completed', NOW() - INTERVAL '3 days'),
  ('99999999-0000-0000-0000-000000000099', 'bbbbbbbb-0000-0000-0000-000000000002', 'donation', 10.00, 0.50, 'EUR', 'completed', NOW() - INTERVAL '7 days')
ON CONFLICT DO NOTHING;

INSERT INTO "Donations" (id, "supporterId", "creatorId", "transactionId", amount, currency, provider, "createdAt")
VALUES
  ('aaaaaaaa-1111-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000002', 'cccccccc-0000-0000-0000-000000000003', '77777777-0000-0000-0000-000000000077', 5.00, 'EUR', 'stripe', NOW() - INTERVAL '1 day'),
  ('bbbbbbbb-1111-0000-0000-000000000002', 'bbbbbbbb-0000-0000-0000-000000000002', 'cccccccc-0000-0000-0000-000000000003', '88888888-0000-0000-0000-000000000088', 3.00, 'EUR', 'stripe', NOW() - INTERVAL '3 days'),
  ('cccccccc-1111-0000-0000-000000000003', 'bbbbbbbb-0000-0000-0000-000000000002', 'cccccccc-0000-0000-0000-000000000003', '99999999-0000-0000-0000-000000000099', 10.00, 'EUR', 'stripe', NOW() - INTERVAL '7 days')
ON CONFLICT DO NOTHING;

SELECT 'Demo data inserted successfully!' as result;
SELECT 'Creator: marie@kofi.demo / password: password123' as login_info;
SELECT 'Supporter: jean@kofi.demo / password: password123' as login_info2;
SELECT 'Creator page: http://localhost:8083/marie-art' as page_url;
