/** Central translation of application and infrastructure errors to HTTP responses. */
import { ErrorRequestHandler, RequestHandler } from 'express';
import {
  BaseError,
  ForeignKeyConstraintError,
  UniqueConstraintError,
  ValidationError,
} from 'sequelize';
import { MulterError } from 'multer';
import { env } from '../config/env';
import errorhandler from '../error/errorHandler';

/** Converts unmatched routes into the same structured error flow as domain failures. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new errorhandler(404, `Ruta ${req.method} ${req.originalUrl} no encontrada`, 'ROUTE_NOT_FOUND'));
};

/** Returns uniform JSON errors without exposing production implementation details. */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next): void => {
  if (error instanceof errorhandler) {
    res.status(error.estado).json({
      success: false,
      error: { code: error.code, message: error.message, details: error.details },
    });
    return;
  }

  if (error instanceof MulterError) {
    res.status(400).json({
      success: false,
      error: { code: 'UPLOAD_ERROR', message: error.message },
    });
    return;
  }

  if (error instanceof UniqueConstraintError) {
    res.status(409).json({
      success: false,
      error: { code: 'DUPLICATE_VALUE', message: 'Ya existe un registro con ese valor' },
    });
    return;
  }

  if (error instanceof ForeignKeyConstraintError) {
    res.status(409).json({
      success: false,
      error: { code: 'RELATION_CONFLICT', message: 'La operación viola una relación existente' },
    });
    return;
  }

  if (error instanceof ValidationError) {
    res.status(400).json({
      success: false,
      error: { code: 'DATABASE_VALIDATION', message: error.message },
    });
    return;
  }

  if (error instanceof BaseError) {
    console.error('Error de base de datos:', error);
  } else {
    console.error('Error no controlado:', error);
  }

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Error interno del servidor',
      ...(env.NODE_ENV === 'development' && { details: String(error) }),
    },
  });
};
