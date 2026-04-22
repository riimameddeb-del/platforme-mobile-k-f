-- Insert demo financing goals for marie-art
DO $$
DECLARE
  marie_id UUID;
BEGIN
  SELECT id INTO marie_id FROM "CreatorProfiles" WHERE slug = 'marie-art';
  
  IF marie_id IS NOT NULL THEN
    -- Delete existing goals for marie to avoid duplicates
    DELETE FROM "FinancingGoals" WHERE "creatorId" = marie_id;
    
    -- Insert new goals
    INSERT INTO "FinancingGoals" (id, "creatorId", title, description, "targetAmount", "currentAmount", currency, active, "createdAt", "updatedAt")
    VALUES 
      (gen_random_uuid(), marie_id, 'Nouvel ordinateur pour créer', 'Pour améliorer la qualité de mes créations', 500.00, 320.00, 'EUR', true, NOW(), NOW()),
      (gen_random_uuid(), marie_id, 'Album de prints 2024', 'Un beau recueil de mes illustrations', 200.00, 200.00, 'EUR', true, NOW(), NOW());
    
    RAISE NOTICE 'Goals inserted for marie-art (id: %)', marie_id;
  ELSE
    RAISE NOTICE 'marie-art profile not found';
  END IF;
END $$;
