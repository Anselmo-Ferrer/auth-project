import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  const statusCode = err instanceof AppError ? err.statusCode : 500
  const message = statusCode === 500 ? 'Erro interno do servidor' : err.message

  if (statusCode === 500) {
    console.error(err)
  }

  return res.status(statusCode).json({ message })
}