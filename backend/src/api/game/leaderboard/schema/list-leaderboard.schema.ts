import z from 'zod';

export const ListLeaderboardQuerySchema = z.object({
  game_id: z.string().min(1, 'game_id is required'),
  limit: z.coerce.number().int().min(1).max(200).default(50).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});

export type IListLeaderboardQuery = z.infer<typeof ListLeaderboardQuerySchema>;

