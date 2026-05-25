import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  const code = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(code).json({ error: message, code });
}
