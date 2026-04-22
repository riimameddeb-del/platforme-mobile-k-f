-- ============================================================
-- MORE DEMO DATA v2 — Valid UUIDs
-- ============================================================

-- Second creator: Lucas (musician)
INSERT INTO "Users" (id, email, "passwordHash", role, "emailVerified", locale, "notifEmail", "notifPush", suspended, "createdAt", "updatedAt")
VALUES (
  '94a073ae-78a8-4024-9bb3-c4c2cccd36f1',
  'lucas@kofi.demo',
  '$2b$12$VrjVcyfuDyNGOXRd7rkuG.GDkSPvWvW39aGFrw137aa9VkUu9Gg5W',
  'creator', true, 'fr', true, true, false, NOW(), NOW()
) ON CONFLICT (email) DO NOTHING;

INSERT INTO "CreatorProfiles" (id, "userId", slug, "displayName", bio, "isPrivate", "commissionsEnabled", currency, "thankYouMessage", "createdAt", "updatedAt")
VALUES (
  'ecd9598a-7489-4566-bc68-030fa50ec203',
  '94a073ae-78a8-4024-9bb3-c4c2cccd36f1',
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
  '78e2f344-b6d9-4f7b-a737-3a9cc90fb3b8',
  'sophie@kofi.demo',
  '$2b$12$VrjVcyfuDyNGOXRd7rkuG.GDkSPvWvW39aGFrw137aa9VkUu9Gg5W',
  'creator', true, 'fr', true, true, false, NOW(), NOW()
) ON CONFLICT (email) DO NOTHING;

INSERT INTO "CreatorProfiles" (id, "userId", slug, "displayName", bio, "isPrivate", "commissionsEnabled", currency, "thankYouMessage", "createdAt", "updatedAt")
VALUES (
  '0ca71c2a-bad2-4bb9-b2d6-aa318294df7f',
  '78e2f344-b6d9-4f7b-a737-3a9cc90fb3b8',
  'sophie-writes',
  'Sophie Leclerc ✍️',
  'Auteure de romans fantastiques et de nouvelles. Je publie des chapitres exclusifs pour mes supporters. Votre soutien me permet d''écrire à plein temps !',
  false, true, 'EUR',
  'Merci infiniment ! ✍️ Votre soutien me touche profondément.',
  NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- ─── More posts for Marie ────────────────────────────────────────────────────
INSERT INTO "Posts" (id, "creatorId", title, body, "mediaS3Keys", visibility, status, "publishedAt", "createdAt", "updatedAt")
VALUES
(
  'a38075e7-a022-4ea6-928d-2331cbb1ce0d',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  'Process : Comment je crée une illustration en 10 étapes 🎨',
  'Beaucoup d''entre vous me demandent comment je travaille. Voici mon processus complet :

**1. Recherche et inspiration** — Je collecte des références sur Pinterest.
**2. Esquisse rapide** — 5-10 minutes de croquis libres.
**3. Esquisse détaillée** — Je développe la meilleure composition.
**4. Lineart** — Tracé propre avec mon stylet Wacom.
**5. Aplats de couleur** — Je pose les couleurs de base.
**6. Ombres** — Ajout des zones d''ombre pour le volume.
**7. Lumières** — Les reflets et zones éclairées.
**8. Textures** — Application de mes brushes aquarelle.
**9. Détails finaux** — Petits ajustements.
**10. Export** — Optimisation pour le web et l''impression.

Quel est votre étape préférée ?',
  '[]', 'public', 'published',
  NOW() - INTERVAL '15 days', NOW() - INTERVAL '15 days', NOW() - INTERVAL '15 days'
),
(
  'd5dd1f5b-91ed-4895-958a-7493627c5f96',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  '🔒 Pack exclusif : 20 palettes de couleurs 2024',
  'Pour ce mois-ci, je vous partage mes 20 palettes de couleurs préférées. Chaque palette est accompagnée de notes sur quand et comment l''utiliser.

Inclus dans ce pack :
- 20 palettes au format ASE et JSON
- Guide d''utilisation PDF
- Exemples d''illustrations
- Conseils pour créer vos propres palettes',
  '[]', 'supporters_only', 'published',
  NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days'
),
(
  'b7e6981d-9d58-40b7-9f11-f5a1b4f9d118',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  'Commission terminée : Portrait de famille 👨‍👩‍👧‍👦',
  'Je viens de terminer cette magnifique commission de portrait de famille. C''est toujours une émotion particulière de capturer les liens familiaux dans une illustration.

Le client voulait un style aquarelle avec des couleurs chaudes et automnales. J''ai passé environ 12 heures sur cette pièce.

Si vous souhaitez commander votre propre portrait, mes commissions sont ouvertes !',
  '[]', 'public', 'published',
  NOW() - INTERVAL '25 days', NOW() - INTERVAL '25 days', NOW() - INTERVAL '25 days'
)
ON CONFLICT DO NOTHING;

-- ─── Posts for Lucas ─────────────────────────────────────────────────────────
INSERT INTO "Posts" (id, "creatorId", title, body, "mediaS3Keys", visibility, status, "publishedAt", "createdAt", "updatedAt")
VALUES
(
  'ff2eeb14-6d83-4aaf-a0d1-f0164b323952',
  'ecd9598a-7489-4566-bc68-030fa50ec203',
  'Mon nouvel EP "Nuit Bleue" est disponible ! 🎵',
  'Après 6 mois de travail intensif, mon nouvel EP "Nuit Bleue" est enfin disponible !

Tracklist :
1. Nuit Bleue (3:42)
2. Lumières de la Ville (4:15)
3. Solitude Douce (3:58)
4. L''Aube (5:02)
5. Retour (4:30)

Disponible sur toutes les plateformes de streaming. Votre soutien sur Ko-fi m''a permis de financer l''enregistrement en studio. Merci !',
  '[]', 'public', 'published',
  NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'
),
(
  '5e4a66e3-4af1-4eac-8405-cf3519d455ff',
  'ecd9598a-7489-4566-bc68-030fa50ec203',
  '🔒 Stems et fichiers sources de "Nuit Bleue"',
  'Pour mes supporters, je partage les fichiers sources complets de mon EP.

Inclus :
- Les stems séparés (batterie, basse, synthés)
- Les fichiers de projet Ableton Live
- Les samples et presets utilisés
- Notes de production détaillées',
  '[]', 'supporters_only', 'published',
  NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'
),
(
  '2b36fa45-884b-4343-8254-054ef63ead84',
  'ecd9598a-7489-4566-bc68-030fa50ec203',
  'Tutoriel : Créer une ambiance cinématique avec des synthés 🎹',
  'Dans ce tutoriel, je vous explique comment créer des nappes sonores cinématiques.

Matériel utilisé :
- Synthétiseur : Arturia PolyBrute
- DAW : Ableton Live 11
- Effets : Valhalla Reverb

Les étapes clés :
1. Choisir la bonne onde de base
2. Ajouter de la réverbération longue
3. Layering avec plusieurs synthés
4. Automation du filtre
5. Mixage dans le contexte',
  '[]', 'public', 'published',
  NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days'
)
ON CONFLICT DO NOTHING;

-- ─── Posts for Sophie ────────────────────────────────────────────────────────
INSERT INTO "Posts" (id, "creatorId", title, body, "mediaS3Keys", visibility, status, "publishedAt", "createdAt", "updatedAt")
VALUES
(
  '9eb72d63-bf49-480c-adec-cce7d4f9b496',
  '0ca71c2a-bad2-4bb9-b2d6-aa318294df7f',
  'Chapitre 1 : "Les Gardiens de l''Aube" — Extrait gratuit ✨',
  'Voici le premier chapitre de mon nouveau roman fantastique.

---

**Chapitre 1 : L''Éveil**

La pluie tombait sur Néoveil depuis trois jours. Lyra regardait les gouttes ruisseler sur la vitre de son appartement au 47ème étage.

Son communicateur vibra. Un message de l''Académie.

*"Mademoiselle Lyra Voss. Votre présence est requise d''urgence. Niveau 0. Code Aurore."*

Code Aurore. Elle n''avait jamais entendu ce code depuis vingt ans.

Elle attrapa son manteau et sortit dans la nuit pluvieuse, ignorant que sa vie venait de changer à jamais.

---

La suite dans le prochain chapitre, réservé aux membres ! 📖',
  '[]', 'public', 'published',
  NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
),
(
  '70c2098a-a15f-4350-b696-f84135475213',
  '0ca71c2a-bad2-4bb9-b2d6-aa318294df7f',
  '🔒 Chapitre 2 : "Les Gardiens de l''Aube" — Complet',
  'Suite du chapitre 2 pour mes membres. Lyra découvre les secrets de l''Académie et rencontre pour la première fois les mystérieux Gardiens...

[Contenu exclusif membres — 4500 mots]',
  '[]', 'supporters_only', 'published',
  NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
),
(
  'db7c8e91-f8c7-47a2-b121-d222036223f2',
  '0ca71c2a-bad2-4bb9-b2d6-aa318294df7f',
  'Mes 5 conseils pour écrire un roman fantastique 📚',
  '**1. Construisez votre monde progressivement**
Ne révélez pas tout dès le début.

**2. Les règles de la magie sont essentielles**
Votre système de magie doit avoir des limites claires.

**3. Les personnages avant le monde**
Ce sont les émotions humaines qui touchent les lecteurs.

**4. Lisez dans et hors du genre**
Les meilleures idées viennent souvent d''ailleurs.

**5. Écrivez tous les jours, même peu**
500 mots par jour = un roman en 6 mois.

Quel est votre plus grand défi en écriture ?',
  '[]', 'public', 'published',
  NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days'
)
ON CONFLICT DO NOTHING;

-- ─── More products for Marie ─────────────────────────────────────────────────
INSERT INTO "Products" (id, "creatorId", title, description, price, currency, type, "fileS3Keys", stock, available, "createdAt", "updatedAt")
VALUES
(
  '0568b5a4-13de-4afd-90a7-c198333b1d98',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  'Carnet de croquis numérique — 50 pages',
  'Mon carnet de croquis numérique avec 50 pages de textures papier réalistes pour Procreate. Inclus : papier aquarelle, papier kraft, papier calque.',
  8.00, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
),
(
  '4e5483f4-995e-4275-bf06-6de0dea77f03',
  (SELECT id FROM "CreatorProfiles" WHERE slug = 'marie-art'),
  'Illustration originale personnalisée (A4)',
  'Je crée une illustration originale à votre demande. Format A4, style aquarelle numérique. Délai : 2-3 semaines. Inclus : fichier numérique HD + print A4 signé.',
  120.00, 'EUR', 'physical', '[]', 5, true, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

-- ─── Products for Lucas ──────────────────────────────────────────────────────
INSERT INTO "Products" (id, "creatorId", title, description, price, currency, type, "fileS3Keys", stock, available, "createdAt", "updatedAt")
VALUES
(
  '71dc4ee1-4384-4dc4-aea6-5eb2e348a70b',
  'ecd9598a-7489-4566-bc68-030fa50ec203',
  'Pack de samples "Nuit Bleue" — 200 samples',
  '200 samples originaux : pads atmosphériques, percussions organiques, textures ambiantes. Format WAV 24-bit/48kHz. Compatibles tous DAW.',
  18.00, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
),
(
  '5f759778-d537-4d57-814a-62dae6c23794',
  'ecd9598a-7489-4566-bc68-030fa50ec203',
  'Preset Pack "Cinematic Synths" pour Serum',
  '50 presets pour Serum. Catégories : Pads, Leads, Basses, Arpeggios, FX. Parfait pour la musique de film.',
  12.00, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
),
(
  '83cad4a5-4efc-483e-8c63-560491936cc4',
  'ecd9598a-7489-4566-bc68-030fa50ec203',
  'Vinyle "Nuit Bleue" — Édition limitée',
  'Pressage vinyle 180g. Édition limitée à 200 exemplaires numérotés. Pochette illustrée. Livraison mondiale.',
  28.00, 'EUR', 'physical', '[]', 47, true, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

-- ─── Products for Sophie ─────────────────────────────────────────────────────
INSERT INTO "Products" (id, "creatorId", title, description, price, currency, type, "fileS3Keys", stock, available, "createdAt", "updatedAt")
VALUES
(
  '73cb2843-c711-4670-bf8a-747518ab6a7c',
  '0ca71c2a-bad2-4bb9-b2d6-aa318294df7f',
  'Ebook "Les Gardiens de l''Aube" — Tome 1',
  'Le premier tome complet. 380 pages. Format ePub et PDF inclus. DRM-free.',
  9.99, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
),
(
  '7c1e9a0b-6052-46c1-a914-33f148e6b859',
  '0ca71c2a-bad2-4bb9-b2d6-aa318294df7f',
  'Guide d''écriture : Construire un monde fantastique',
  'Mon guide complet de worldbuilding. 120 pages avec exercices pratiques, templates et exemples. Format PDF.',
  14.99, 'EUR', 'digital', '[]', 999, true, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

-- ─── Subscription tiers for Lucas ────────────────────────────────────────────
INSERT INTO "SubscriptionTiers" (id, "creatorId", name, description, "monthlyPrice", currency, benefits, "sortOrder", "createdAt", "updatedAt")
VALUES
(
  'a38075e7-a022-4ea6-928d-2331cbb1ce0e',
  'ecd9598a-7489-4566-bc68-030fa50ec203',
  '🎵 Mélomane',
  'Pour ceux qui aiment ma musique',
  3.00, 'EUR',
  '["Accès aux posts publics", "Newsletter mensuelle", "Votre nom dans les crédits"]',
  1, NOW(), NOW()
),
(
  'd5dd1f5b-91ed-4895-958a-7493627c5f97',
  'ecd9598a-7489-4566-bc68-030fa50ec203',
  '🎹 Producteur',
  'Pour les passionnés de production musicale',
  7.00, 'EUR',
  '["Tout du niveau Mélomane", "Accès aux stems", "Tutoriels exclusifs", "Discount 20% sur les packs"]',
  2, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

INSERT INTO "SubscriptionTiers" (id, "creatorId", name, description, "monthlyPrice", currency, benefits, "sortOrder", "createdAt", "updatedAt")
VALUES
(
  'b7e6981d-9d58-40b7-9f11-f5a1b4f9d119',
  '0ca71c2a-bad2-4bb9-b2d6-aa318294df7f',
  '📖 Lecteur',
  'Accès aux chapitres exclusifs',
  4.00, 'EUR',
  '["Chapitres exclusifs en avant-première", "Newsletter mensuelle", "Accès aux brouillons"]',
  1, NOW(), NOW()
),
(
  'ff2eeb14-6d83-4aaf-a0d1-f0164b323953',
  '0ca71c2a-bad2-4bb9-b2d6-aa318294df7f',
  '✍️ Éditeur',
  'Participez à la création',
  10.00, 'EUR',
  '["Tout du niveau Lecteur", "Influence sur l''histoire", "Notes de l''auteure", "Ebook offert chaque trimestre"]',
  2, NOW(), NOW()
)
ON CONFLICT DO NOTHING;

SELECT 'All demo data inserted!' as result;
SELECT count(*) as total_posts FROM "Posts";
SELECT count(*) as total_products FROM "Products";
SELECT count(*) as total_creators FROM "CreatorProfiles";
