import sqlite3
import json
from datetime import datetime

db_path = r"C:\Users\alnik\FP_PEMWEB-AJG\FP-PEMWEB-NIH\backend\prisma\dev.db"

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    # Create admin user if not exists
    cursor.execute('''
        INSERT OR IGNORE INTO "Users" 
        (id, email, username, password, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (
        'admin-user-id',
        'admin@example.com',
        'admin',
        'hashed_password',
        'SUPER_ADMIN',
        datetime.now().isoformat(),
        datetime.now().isoformat()
    ))
    
    # Create game template if not exists
    cursor.execute('''
        INSERT OR IGNORE INTO "GameTemplates"
        (id, slug, name, description, is_time_limit_based, is_life_based, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        'template-id',
        'counting-dots',
        'Counting Dots',
        'Count the dots game',
        1,
        0,
        datetime.now().isoformat(),
        datetime.now().isoformat()
    ))
    
    # Create game with specific ID
    game_json = json.dumps({"levels": 5, "description": "Count dots game with 5 levels"})
    cursor.execute('''
        INSERT OR REPLACE INTO "Games"
        (id, name, description, thumbnail_image, game_template_id, creator_id, is_published, game_json, total_played, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        'b6c78dc4-7325-43c9-8280-45ba074e21e8',
        'Counting Dots - Default',
        'Default Counting Dots Game',
        'counting-dots-thumb.png',
        'template-id',
        'admin-user-id',
        1,
        game_json,
        0,
        datetime.now().isoformat(),
        datetime.now().isoformat()
    ))
    
    conn.commit()
    print("✅ Game created successfully!")
    
    # Verify
    cursor.execute('SELECT * FROM "Games" WHERE id = ?', ('b6c78dc4-7325-43c9-8280-45ba074e21e8',))
    result = cursor.fetchone()
    print(f"✅ Verified: {result}")
    
except Exception as e:
    print(f"❌ Error: {e}")
    conn.rollback()
finally:
    conn.close()
