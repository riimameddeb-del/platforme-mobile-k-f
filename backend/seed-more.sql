-- ============================================================
-- MORE DEMO DATA — More creators, products, posts
-- ============================================================

-- Second creator: Lucas (musician)
INSERT INTO "Users" (id, email, "passwordHash", role, "emailVerified", locale, "notifEmail", "notifPush", suspended, "createdAt", "updatedAt")
VALUES (
  'lucas-user-0000-0000-0000-000000000010',
  'lucas@kofi.demo',
  '$2b$12$VrjVcyfuDyNGOXRd7rkuG.GDkSPvWvW39aGFrw137aa9VkUu9Gg5W',
  'creator', true, 'fr', true, true, false, NOW(), NOW()
) ON CONFLICT (email) DO NOTHING;

INSERT INTO "CreatorProfiles" (id, "userId", slug, "displayName", bio, "isPrivate", "commissionsEnabled", currency, "thankYouMessage", "createdAt", "updatedAt")
VALUES (
  'lucas-prof-0000-0000-0000-000000000011',
  'lucas-user-0000-0000-0000-000000000010',
  'lucas-music',
  'Lucas Martin 🎵',
  'Compositeur et producteur musical indépendant. Je crée des musiques pour films, jeux vidéo et podcasts. Chaque café m''aide à financer mon prochain album !',
  false, true, 'EUR',
  'Merci pour votre soutien ! 🎵 Votre café me permet de continuer à créer de la musique.',
  NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- Third creator: Sophie (writer)
INSERT INTO "Users" (id, email, "passwordHash", role, "emailVerified", locale, "notifEmail", "notifPush", suspended, "createdAt", "updatedAt")
VALUES (
  'sophie-user-000-0000-0000-000000000020',
  'sophie@kofi.demo',
  '$2b$12$VrjVcyfuDyNGOXRd7rkuG.GDkSPvWvW39aGFrw137aa9VkUu9Gg5W',
  'creator', true, 'fr', true, true, false, NOW(), NOW()
) ON CONFLICT (email) DO NOTHING;

INSERT INTO "CreatorProfiles" (id, "userId", slug, "displayName", bio, "isPrivate", "commissionsEnabled", currency, "thankYouMessage", "createdAt", "updatedAt")
VALUES (
  'sophie-prof-000-0000-0000-000000000021',
  'sophie-user-000-0000-0000-000000000020',
  'sophie-writes',
  'Sophie Leclerc ✍️',
  'Auteure de romans fantastiques et de nouvelles. Je publie des chapitres exclusifs pour mes supporters. Votre soutien me permet d''écrire à plein temps !',
  false, true, 'EUR',
  'Merci infiniment ! ✍️ Votre soutien me touche profondément et m''aide à continuer d''écrire.',
  NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- ─── More posts for Marie ────────────────────────────────────────────────────
INSERT INTO "Posts" (id, "creatorId", title, body, "mediaS3Keys", visibility, status, "publishedAt", "createdAt", "updatedAt")
VALUES
(
  'marie-post-4-0000-0000-000000000044',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  'Process : Comment je crée une illustration en 10 étapes 🎨',
  'Beaucoup d''entre vous me demandent comment je travaille. Voici mon processus complet pour créer une illustration numérique :

1. **Recherche et inspiration** — Je commence par collecter des références sur Pinterest et dans mes carnets de croquis.
2. **Esquisse rapide** — 5-10 minutes de croquis libres pour explorer les compositions.
3. **Esquisse détaillée** — Je choisis la meilleure composition et je la développe.
4. **Lineart** — Tracé propre des contours avec mon stylet Wacom.
5. **Aplats de couleur** — Je pose les couleurs de base.
6. **Ombres** — Ajout des zones d''ombre pour donner du volume.
7. **Lumières** — Les reflets et les zones éclairées.
8. **Textures** — Application de mes brushes aquarelle signature.
9. **Détails finaux** — Petits ajustements et finitions.
10. **Export** — Optimisation pour le web et l''impression.

Quel est votre étape préférée dans le processus créatif ?',
  '[]', 'public', 'published',
  NOW() - INTERVAL '15 days', NOW() - INTERVAL '15 days', NOW() - INTERVAL '15 days'
),
(
  'marie-post-5-0000-0000-000000000055',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  '🔒 Pack de ressources exclusif : Palettes de couleurs 2024',
  'Pour ce mois-ci, je vous partage mes 20 palettes de couleurs préférées que j''utilise dans mes illustrations. Chaque palette est accompagnée de notes sur quand et comment l''utiliser.

Inclus dans ce pack :
- 20 palettes au format ASE (Adobe) et JSON
- Guide d''utilisation PDF
- Exemples d''illustrations utilisant chaque palette
- Mes conseils pour créer vos propres palettes harmonieuses

Téléchargez le pack en cliquant sur le lien ci-dessous (réservé aux membres).',
  '[]', 'supporters_only', 'published',
  NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days'
),
(
  'marie-post-6-0000-0000-000000000066',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  'Nouvelle commission terminée : Portrait de famille 👨‍👩‍👧‍👦',
  'Je viens de terminer cette magnifique commission de portrait de famille pour un client. C''est toujours une émotion particulière de capturer les liens familiaux dans une illustration.

Le client voulait un style aquarelle avec des couleurs chaudes et automnales. J''ai passé environ 12 heures sur cette pièce.

Si vous souhaitez commander votre propre portrait ou illustration personnalisée, mes commissions sont ouvertes ! Consultez ma page pour les tarifs et délais.',
  '[]', 'public', 'published',
  NOW() - INTERVAL '25 days', NOW() - INTERVAL '25 days', NOW() - INTERVAL '25 days'
)
ON CONFLICT DO NOTHING;

-- ─── Posts for Lucas ─────────────────────────────────────────────────────────
INSERT INTO "Posts" (id, "creatorId", title, body, "mediaS3Keys", visibility, status, "publishedAt", "createdAt", "updatedAt")
VALUES
(
  'lucas-post-1-0000-0000-000000000101',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'lucas-music'),
  'Mon nouvel EP "Nuit Bleue" est disponible ! 🎵',
  'Après 6 mois de travail intensif, mon nouvel EP "Nuit Bleue" est enfin disponible ! Cet EP de 5 titres explore les thèmes de la mélancolie nocturne et de l''espoir.

Tracklist :
1. Nuit Bleue (3:42)
2. Lumières de la Ville (4:15)
3. Solitude Douce (3:58)
4. L''Aube (5:02)
5. Retour (4:30)

Disponible sur toutes les plateformes de streaming. Votre soutien sur Ko-fi m''a permis de financer l''enregistrement en studio. Merci du fond du cœur !',
  '[]', 'public', 'published',
  NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'
),
(
  'lucas-post-2-0000-0000-000000000102',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'lucas-music'),
  '🔒 Stems et fichiers sources de "Nuit Bleue"',
  'Pour mes supporters, je partage les fichiers sources complets de mon EP "Nuit Bleue". Vous trouverez :

- Les stems séparés (batterie, basse, synthés, voix)
- Les fichiers de projet Ableton Live
- Les samples et presets utilisés
- Notes de production détaillées

Ces fichiers sont parfaits pour apprendre la production musicale ou remixer mes morceaux (usage personnel uniquement).',
  '[]', 'supporters_only', 'published',
  NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'
),
(
  'lucas-post-3-0000-0000-000000000103',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'lucas-music'),
  'Tutoriel : Créer une ambiance cinématique avec des synthés 🎹',
  'Dans ce tutoriel, je vous explique comment créer des nappes sonores cinématiques avec des synthétiseurs. Technique utilisée dans mon morceau "L''Aube".

Matériel utilisé :
- Synthétiseur : Arturia PolyBrute
- DAW : Ableton Live 11
- Effets : Valhalla Reverb, Eventide H9

Les étapes clés :
1. Choisir la bonne onde de base (pad ou strings)
2. Ajouter de la réverbération longue
3. Layering avec plusieurs synthés
4. Automation du filtre pour le mouvement
5. Mixage dans le contexte de la piste

Posez vos questions en commentaires !',
  '[]', 'public', 'published',
  NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days'
)
ON CONFLICT DO NOTHING;

-- ─── Posts for Sophie ────────────────────────────────────────────────────────
INSERT INTO "Posts" (id, "creatorId", title, body, "mediaS3Keys", visibility, status, "publishedAt", "createdAt", "updatedAt")
VALUES
(
  'sophie-post-1-000-0000-000000000201',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'sophie-writes'),
  'Chapitre 1 : "Les Gardiens de l''Aube" — Extrait gratuit ✨',
  'Voici le premier chapitre de mon nouveau roman fantastique "Les Gardiens de l''Aube". J''espère que vous apprécierez cette plongée dans un monde où la magie et la technologie coexistent.

---

**Chapitre 1 : L''Éveil**

La pluie tombait sur Néoveil depuis trois jours sans interruption. Lyra regardait les gouttes ruisseler sur la vitre de son appartement au 47ème étage, les yeux perdus dans le ballet des lumières de la ville en contrebas.

Son communicateur vibra. Un message de l''Académie.

*"Mademoiselle Lyra Voss. Votre présence est requise d''urgence. Niveau 0. Code Aurore."*

Code Aurore. Elle n''avait jamais entendu ce code. Personne ne l''avait entendu depuis vingt ans.

Elle attrapa son manteau et sortit dans la nuit pluvieuse, ignorant que sa vie venait de changer à jamais.

---

La suite dans le prochain chapitre, réservé aux membres ! 📖',
  '[]', 'public', 'published',
  NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
),
(
  'sophie-post-2-000-0000-000000000202',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'sophie-writes'),
  '🔒 Chapitre 2 : "Les Gardiens de l''Aube" — Complet',
  'Suite et fin du chapitre 2 pour mes membres. Lyra découvre les secrets de l''Académie et rencontre pour la première fois les mystérieux Gardiens...

[Contenu exclusif membres — 4500 mots]',
  '[]', 'supporters_only', 'published',
  NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
),
(
  'sophie-post-3-000-0000-000000000203',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'sophie-writes'),
  'Mes 5 conseils pour écrire un roman fantastique 📚',
  'Après avoir publié 3 romans et des dizaines de nouvelles, voici mes conseils les plus précieux pour écrire de la fantasy :

**1. Construisez votre monde progressivement**
Ne révélez pas tout dès le début. Laissez le lecteur découvrir votre univers au fil de l''histoire.

**2. Les règles de la magie sont essentielles**
Votre système de magie doit avoir des limites claires. La magie sans contraintes crée des personnages trop puissants et des histoires sans tension.

**3. Les personnages avant le monde**
Même dans un univers fantastique, ce sont les émotions humaines qui touchent les lecteurs.

**4. Lisez dans et hors du genre**
Les meilleures idées viennent souvent d''ailleurs. Je lis autant de SF que de fantasy, mais aussi des romans historiques et des essais.

**5. Écrivez tous les jours, même peu**
500 mots par jour = un roman en 6 mois. La régularité bat l''inspiration.

Quel est votre plus grand défi en écriture ?',
  '[]', 'public', 'published',
  NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days'
)
ON CONFLICT DO NOTHING;

-- ─── More products for Marie ─────────────────────────────────────────────────
INSERT INTO "Products" (id, "creatorId", title, description, price, currency, type, "fileS3Keys", stock, available, "createdAt", "updatedAt")
VALUES
(
  'marie-prod-4-0000-0000-000000000074',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  'Carnet de croquis numérique — 50 pages',
  'Mon carnet de croquis numérique avec 50 pages de textures papier réalistes pour Procreate. Idéal pour les artistes qui veulent retrouver la sensation du papier en numérique. Inclus : papier aquarelle, papier kraft, papier calque.',
  8.00, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
),
(
  'marie-prod-5-0000-0000-000000000075',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  'Illustration originale personnalisée (A4)',
  'Je crée une illustration originale à votre demande. Format A4, style aquarelle numérique. Délai : 2-3 semaines. Inclus : fichier numérique haute résolution + print A4 signé.',
  120.00, 'EUR', 'physical', '[]', 5, true, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

-- ─── Products for Lucas ──────────────────────────────────────────────────────
INSERT INTO "Products" (id, "creatorId", title, description, price, currency, type, "fileS3Keys", stock, available, "createdAt", "updatedAt")
VALUES
(
  'lucas-prod-1-0000-0000-000000000081',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'lucas-music'),
  'Pack de samples "Nuit Bleue" — 200 samples',
  'Le pack de samples officiel de mon EP "Nuit Bleue". 200 samples originaux : pads atmosphériques, percussions organiques, textures ambiantes, one-shots de synthés. Format WAV 24-bit/48kHz. Compatibles tous DAW.',
  18.00, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
),
(
  'lucas-prod-2-0000-0000-000000000082',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'lucas-music'),
  'Preset Pack "Cinematic Synths" pour Serum',
  '50 presets pour Serum inspirés de mes productions. Catégories : Pads, Leads, Basses, Arpeggios, FX. Parfait pour la musique de film et les jeux vidéo.',
  12.00, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
),
(
  'lucas-prod-3-0000-0000-000000000083',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'lucas-music'),
  'Vinyle "Nuit Bleue" — Édition limitée',
  'Pressage vinyle 180g de mon EP "Nuit Bleue". Édition limitée à 200 exemplaires numérotés. Pochette illustrée par Marie Dupont. Livraison mondiale.',
  28.00, 'EUR', 'physical', '[]', 47, true, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

-- ─── Products for Sophie ─────────────────────────────────────────────────────
INSERT INTO "Products" (id, "creatorId", title, description, price, currency, type, "fileS3Keys", stock, available, "createdAt", "updatedAt")
VALUES
(
  'sophie-prod-1-00-0000-000000000091',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'sophie-writes'),
  'Ebook "Les Gardiens de l''Aube" — Tome 1',
  'Le premier tome complet de ma saga fantastique "Les Gardiens de l''Aube". 380 pages. Format ePub et PDF inclus. DRM-free.',
  9.99, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
),
(
  'sophie-prod-2-00-0000-000000000092',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'sophie-writes'),
  'Guide d''écriture : Construire un monde fantastique',
  'Mon guide complet de worldbuilding pour les auteurs de fantasy. 120 pages avec exercices pratiques, templates et exemples tirés de mes romans. Format PDF.',
  14.99, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
),
(
  'sophie-prod-3-00-0000-000000000093',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'sophie-writes'),
  'Livre dédicacé "Les Gardiens de l''Aube"',
  'Exemplaire papier du tome 1 dédicacé personnellement par l''auteure. Avec un marque-page illustré offert. Livraison en France uniquement.',
  22.00, 'EUR', 'physical', '[]', 20, true, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

-- ─── Subscription tiers for Lucas ────────────────────────────────────────────
INSERT INTO "SubscriptionTiers" (id, "creatorId", name, description, "monthlyPrice", currency, benefits, "sortOrder", "createdAt", "updatedAt")
VALUES
(
  'lucas-tier-1-0000-0000-000000000031',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'lucas-music'),
  '🎵 Mélomane',
  'Pour ceux qui aiment ma musique',
  3.00, 'EUR',
  '["Accès aux posts publics", "Newsletter mensuelle", "Votre nom dans les crédits"]',
  1, NOW(), NOW()
),
(
  'lucas-tier-2-0000-0000-000000000032',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'lucas-music'),
  '🎹 Producteur',
  'Pour les passionnés de production musicale',
  7.00, 'EUR',
  '["Tout du niveau Mélomane", "Accès aux stems et fichiers sources", "Tutoriels exclusifs", "Discount 20% sur les packs"]',
  2, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

INSERT INTO "SubscriptionTiers" (id, "creatorId", name, description, "monthlyPrice", currency, benefits, "sortOrder", "createdAt", "updatedAt")
VALUES
(
  'sophie-tier-1-000-0000-000000000041',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'sophie-writes'),
  '📖 Lecteur',
  'Accès aux chapitres exclusifs',
  4.00, 'EUR',
  '["Chapitres exclusifs en avant-première", "Newsletter mensuelle", "Accès aux brouillons"]',
  1, NOW(), NOW()
),
(
  'sophie-tier-2-000-0000-000000000042',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'sophie-writes'),
  '✍️ Éditeur',
  'Participez à la création',
  10.00, 'EUR',
  '["Tout du niveau Lecteur", "Influence sur l''histoire (votes)", "Accès aux notes de l''auteure", "Ebook offert chaque trimestre"]',
  2, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

SELECT 'More demo data inserted!' as result;
SELECT count(*) as total_posts FROM "Posts";
SELECT count(*) as total_products FROM "Products";
SELECT count(*) as total_creators FROM "CreatorProfiles";
