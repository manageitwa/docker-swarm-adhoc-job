import { Request, Response, NextFunction } from 'express';
import { Logger } from 'log4js';

export interface AppError extends Error {
  status?: number;
}

export default function errorHandler(logger?: Logger) {
  return (
    err: AppError,
    request: Request,
    response: Response,
    next: NextFunction,
  ) => {
    logger?.error(err.message);
    response.status(err.status ?? 500).json({
      success: false,
      message: err.message ?? 'Internal server error',
    });
  };
}
