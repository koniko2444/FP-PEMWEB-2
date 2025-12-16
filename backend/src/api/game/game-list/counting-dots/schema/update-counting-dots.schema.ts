import z from 'zod';

export const UpdateCountingDotsSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  description: z.string().optional(),
  thumbnail_image: z.any().optional(),
  // Sama seperti create: terima string dari form-data lalu coerce ke number
  max_value: z.coerce.number().min(1).max(20).optional(),
  levels: z.coerce.number().min(1).max(10).optional(),
  is_publish_immediately: z.coerce.boolean().optional(),
});

export type IUpdateCountingDots = z.infer<typeof UpdateCountingDotsSchema>;