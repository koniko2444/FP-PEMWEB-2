import { StatusCodes } from 'http-status-codes';

import { ErrorResponse, prisma } from '@/common';

import {
  type ICreateLeaderboard,
  type IListLeaderboardQuery,
  type IUpdateLeaderboard,
} from './schema';

export abstract class LeaderboardService {
  /**
   * Create leaderboard entry
   */
  static async createEntry(
    data: ICreateLeaderboard,
    user_id_from_token?: string,
  ) {
      const game = await prisma.games.findUnique({
        where: { id: data.game_id },
        select: { id: true },
      });

      if (!game) {
        throw new ErrorResponse(StatusCodes.NOT_FOUND, 'Game not found');
      }

    const entry = await prisma.leaderboard.create({
      data: {
        game_id: data.game_id,
        user_id: data.user_id ?? user_id_from_token ?? null,
        player_name: data.player_name,
        score: data.score,
        difficulty: data.difficulty,
        time_taken: data.time_taken,
      },
      select: {
        id: true,
        game_id: true,
        user_id: true,
        player_name: true,
        score: true,
        difficulty: true,
        time_taken: true,
        created_at: true,
      },
    });

    return entry;
  }

  /**
   * List leaderboard entries per game
   */
  static async listEntries(query: IListLeaderboardQuery) {
    const limit = query.limit ?? 50;
    const offset = query.offset ?? 0;

    const [total, data] = await prisma.$transaction([
      prisma.leaderboard.count({ where: { game_id: query.game_id } }),
      prisma.leaderboard.findMany({
        where: { game_id: query.game_id },
        orderBy: [
          { score: 'desc' },
          { time_taken: 'asc' },
          { created_at: 'asc' },
        ],
        skip: offset,
        take: limit,
        select: {
          id: true,
          game_id: true,
          user_id: true,
          player_name: true,
          score: true,
          difficulty: true,
          time_taken: true,
          created_at: true,
        },
      }),
    ]);

    return {
      data,
      meta: {
        total,
        limit,
        offset,
      },
    };
  }

  /**
   * Update leaderboard entry (restricted to SUPER_ADMIN)
   */
  static async updateEntry(id: string, data: IUpdateLeaderboard) {
    const entry = await prisma.leaderboard.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!entry) {
      throw new ErrorResponse(StatusCodes.NOT_FOUND, 'Leaderboard entry not found');
    }

    const updated = await prisma.leaderboard.update({
      where: { id },
      data: {
        player_name: data.player_name,
        score: data.score,
        difficulty: data.difficulty,
        time_taken: data.time_taken,
      },
      select: {
        id: true,
        game_id: true,
        player_name: true,
        score: true,
        difficulty: true,
        time_taken: true,
        created_at: true,
      },
    });

    return updated;
  }

  /**
   * Delete leaderboard entry (restricted to SUPER_ADMIN)
   */
  static async deleteEntry(id: string) {
    const entry = await prisma.leaderboard.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!entry) {
      throw new ErrorResponse(StatusCodes.NOT_FOUND, 'Leaderboard entry not found');
    }

    await prisma.leaderboard.delete({ where: { id } });

    return { id };
  }
}

