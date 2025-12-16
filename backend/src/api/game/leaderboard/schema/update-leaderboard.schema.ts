import z from 'zod';

export const UpdateLeaderboardSchema = z.object({
  player_name: z.string().min(1).max(128).optional(),
  score: z.coerce.number().int().min(0).optional(),
  difficulty: z.string().max(64).optional(),
  time_taken: z.coerce.number().int().min(0).optional(),
});

export type IUpdateLeaderboard = z.infer<typeof UpdateLeaderboardSchema>;

