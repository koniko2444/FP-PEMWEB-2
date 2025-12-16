import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Creating game...');
    
    // Get or create a user first
    let user = await prisma.users.findFirst();
    
    if (!user) {
      user = await prisma.users.create({
        data: {
          id: '00000000-0000-0000-0000-000000000001',
          email: 'admin@example.com',
          username: 'admin',
          password: 'password',
          role: 'SUPER_ADMIN',
        }
      });
    }
    
    // Get or create game template
    let template = await prisma.gameTemplates.findUnique({
      where: { slug: 'counting-dots' }
    });
    
    if (!template) {
      template = await prisma.gameTemplates.create({
        data: {
          id: '550e8400-e29b-41d4-a716-446655440000',
          slug: 'counting-dots',
          name: 'Counting Dots',
          description: 'Count the dots correctly',
          logo: 'counting-dots-logo.png',
          is_time_limit_based: true,
          is_life_based: false,
        }
      });
    }
    
    // Create or update game with specific ID
    const game = await prisma.games.upsert({
      where: { id: 'b6c78dc4-7325-43c9-8280-45ba074e21e8' },
      create: {
        id: 'b6c78dc4-7325-43c9-8280-45ba074e21e8',
        name: 'Counting Dots - Default',
        description: 'Default Counting Dots Game',
        thumbnail_image: 'counting-dots-thumb.png',
        game_template_id: template.id,
        creator_id: user.id,
        is_published: true,
        game_json: {
          levels: 5,
          description: 'Count dots game with 5 levels',
        },
        total_played: 0,
      },
      update: {
        is_published: true,
      }
    });
    
    console.log('✅ Game created successfully:', game);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
