import type { Request, Response, NextFunction } from 'express';

/**
 * Async handler wrapper for Express routes
 * Catches async errors and passes them to Express error handler
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
