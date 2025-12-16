-- CreateGame
INSERT INTO "Games" (id, name, description, thumbnail_image, game_template_id, creator_id, is_published, game_json, total_played, created_at, updated_at)
SELECT 
  'b6c78dc4-7325-43c9-8280-45ba074e21e8',
  'Counting Dots - Default',
  'Default Counting Dots Game for Testing',
  'counting-dots-thumb.png',
  id,
  (SELECT id FROM "Users" LIMIT 1),
  true,
  json('{"levels": 5, "description": "Count dots game with 5 levels"}'),
  0,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "GameTemplates" 
WHERE slug = 'counting-dots'
AND NOT EXISTS (
  SELECT 1 FROM "Games" WHERE id = 'b6c78dc4-7325-43c9-8280-45ba074e21e8'
);
