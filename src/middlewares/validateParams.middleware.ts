import { NextFunction, Request, Response } from 'express';
import { isPositiveBigIntString, isUuid, rejectValidation } from './validation.helpers';

// Para recursos con id UUID (users, rooms, equipment).
export const validateUuidParam =
  (label: string, name = 'id') =>
  (req: Request, res: Response, next: NextFunction): void => {
    const value = req.params[name];
    if (typeof value !== 'string' || !isUuid(value)) {
      rejectValidation(res, `El identificador de ${label} debe ser un UUID válido.`);
      return;
    }
    next();
  };

// Para recursos con id BIGINT (incidents).
export const validateBigIntParam =
  (label: string, name = 'id') =>
  (req: Request, res: Response, next: NextFunction): void => {
    const value = req.params[name];
    if (typeof value !== 'string' || !isPositiveBigIntString(value)) {
      rejectValidation(res, `El identificador de ${label} debe ser un entero positivo.`);
      return;
    }
    next();
  };
