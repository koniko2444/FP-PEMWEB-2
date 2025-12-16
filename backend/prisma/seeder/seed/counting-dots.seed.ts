import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const countingDotsSeed = async () => {
  try {
    console.log('🌱 Seed Counting Dots game');

    // Create game template for counting dots if not exists
    const gameTemplate = await prisma.gameTemplates.upsert({
      where: { slug: 'counting-dots' },
      create: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        slug: 'counting-dots',
        name: 'Counting Dots',
        description: 'Count the dots correctly',
        logo: 'counting-dots-logo.png',
        is_time_limit_based: true,
        is_life_based: false,
      },
      update: {},
    });

    // Create default admin user if not exists
    const adminUser = await prisma.users.findFirst({
      where: { role: 'SUPER_ADMIN' },
    });

    const creatorId = adminUser?.id || '00000000-0000-0000-0000-000000000001';

    // Create the specific game instance with the ID you need
    const game = await prisma.games.upsert({
      where: { id: 'b6c78dc4-7325-43c9-8280-45ba074e21e8' },
      create: {
        id: 'b6c78dc4-7325-43c9-8280-45ba074e21e8',
        name: 'Counting Dots - Default',
        description: 'Default Counting Dots Game',
        thumbnail_image: 'counting-dots-thumb.png',
        game_template_id: gameTemplate.id,
        creator_id: creatorId,
        is_published: true,
        game_json: {
          levels: 5,
          description: 'Count dots game with 5 levels',
        },
        total_played: 0,
      },
      update: {
        is_published: true,
      },
    });

    console.log('✅ Counting Dots game created:', game.id);
    return game;
  } catch (error) {
    console.error('❌ Error seeding Counting Dots:', error);
    throw error;
  }
};
