-- Create or get admin user
INSERT OR IGNORE INTO "Users" (id, email, username, password, role, created_at, updated_at)
VALUES ('admin-user-id', 'admin@example.com', 'admin', 'hashed_password', 'SUPER_ADMIN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Create or get game template
INSERT OR IGNORE INTO "GameTemplates" (id, slug, name, description, is_time_limit_based, is_life_based, created_at, updated_at)
VALUES ('template-id', 'counting-dots', 'Counting Dots', 'Count the dots game', 1, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Create game with the specific ID
INSERT OR REPLACE INTO "Games" (id, name, description, thumbnail_image, game_template_id, creator_id, is_published, game_json, total_played, created_at, updated_at)
VALUES ('b6c78dc4-7325-43c9-8280-45ba074e21e8', 'Counting Dots - Default', 'Default Counting Dots Game', 'counting-dots-thumb.png', 'template-id', 'admin-user-id', 1, json('{"levels": 5, "description": "Count dots game with 5 levels"}'), 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
