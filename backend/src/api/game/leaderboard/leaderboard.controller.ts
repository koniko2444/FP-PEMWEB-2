import {
  type NextFunction,
  type Request,
  type Response,
  Router,
} from 'express';
import { StatusCodes } from 'http-status-codes';

import {
  type AuthedRequest,
  SuccessResponse,
  validateAuth,
  validateBody,
} from '@/common';
import { AdditionalValidation } from '@/utils';

import { LeaderboardService } from './leaderboard.service';
import {
  CreateLeaderboardSchema,
  ListLeaderboardQuerySchema,
  UpdateLeaderboardSchema,
  type ICreateLeaderboard,
  type IUpdateLeaderboard,
} from './schema';

export const LeaderboardRouter = Router()
  // Create leaderboard entry (public, but game must be published)
  .post(
    '/',
    validateAuth({ optional: true }),
    validateBody({ schema: CreateLeaderboardSchema }),
    async (
      request: AuthedRequest<{}, {}, ICreateLeaderboard>,
      response: Response,
      next: NextFunction,
    ) => {
      try {
        const entry = await LeaderboardService.createEntry(
          request.body,
          request.user?.user_id,
        );
        const result = new SuccessResponse(
          StatusCodes.CREATED,
          'Leaderboard entry created',
          entry,
        );
        return response.status(result.statusCode).json(result.json());
      } catch (error) {
        return next(error);
      }
    },
  )
  // List leaderboard entries per game (public)
  .get(
    '/',
    async (request: Request, response: Response, next: NextFunction) => {
      try {
        const query = AdditionalValidation.validate(
          ListLeaderboardQuerySchema,
          request.query,
        );
        const resultData = await LeaderboardService.listEntries(query);
        const result = new SuccessResponse(
          StatusCodes.OK,
          'Leaderboard fetched',
          resultData.data,
          resultData.meta,
        );
        return response.status(result.statusCode).json(result.json());
      } catch (error) {
        return next(error);
      }
    },
  )
  // Update leaderboard entry (boleh diakses tanpa auth, misalnya dari player)
  .patch(
    '/:id',
    validateAuth({ optional: true }),
    validateBody({ schema: UpdateLeaderboardSchema }),
    async (
      request: AuthedRequest<{ id: string }, {}, IUpdateLeaderboard>,
      response: Response,
      next: NextFunction,
    ) => {
      try {
        const updated = await LeaderboardService.updateEntry(
          request.params.id,
          request.body,
        );
        const result = new SuccessResponse(
          StatusCodes.OK,
          'Leaderboard entry updated',
          updated,
        );
        return response.status(result.statusCode).json(result.json());
      } catch (error) {
        return next(error);
      }
    },
  )
  // Delete leaderboard entry (boleh diakses tanpa auth, misalnya dari player)
  .delete(
    '/:id',
    validateAuth({ optional: true }),
    async (
      request: AuthedRequest<{ id: string }>,
      response: Response,
      next: NextFunction,
    ) => {
      try {
        const resultData = await LeaderboardService.deleteEntry(request.params.id);
        const result = new SuccessResponse(
          StatusCodes.OK,
          'Leaderboard entry deleted',
          resultData,
        );
        return response.status(result.statusCode).json(result.json());
      } catch (error) {
        return next(error);
      }
    },
  );

