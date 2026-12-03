import type { NextFunction, Request, Response } from 'express';
import { logger } from '../utils/logger.ts';

export function apiNotFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: 'Not Found',
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function apiErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  logger.error('Unhandled server error', err);

  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred while processing the request.',
  });
}
