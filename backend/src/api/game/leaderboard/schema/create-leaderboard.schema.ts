import z from 'zod';

export const CreateLeaderboardSchema = z.object({
  game_id: z.string().min(1, 'game_id is required'),
  user_id: z.string().min(1).optional(),
  player_name: z.string().min(1).max(128),
  score: z.coerce.number().int().min(0),
  difficulty: z.string().max(64).optional(),
  time_taken: z.coerce.number().int().min(0).optional(),
});

export type ICreateLeaderboard = z.infer<typeof CreateLeaderboardSchema>;

