import z from 'zod';

import { OrderBySchema, PaginationSchema } from '@/common';

// Sinkron dengan enum ROLE pada prisma/schema.prisma
const ROLE_VALUES = ['USER', 'ADMIN', 'SUPER_ADMIN'] as const;

export const UserPaginationQuerySchema = z.object({
  page: PaginationSchema.pageSchema,
  perPage: PaginationSchema.perPageSchema,
  role: z.optional(z.enum(ROLE_VALUES)),
  search: z.optional(z.string().max(256)),
  orderByName: OrderBySchema,
  orderById: OrderBySchema,
  orderByCreatedAt: OrderBySchema,
});

export type IUserPaginationQuery = z.infer<typeof UserPaginationQuerySchema>;
