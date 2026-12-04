import { NextFunction, Request, Response } from 'express';
import { isUserRole } from '../auth/roles';
import {
  hasOnlyKeys,
  isAbsentOr,
  isBoundedText,
  isEmail,
  isPassword,
  isPlainObject,
  rejectValidation
} from './validation.helpers';

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

export const validateCreateUserPayload = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['email', 'nombre', 'rol', 'password', 'activo']) ||
    !isEmail(body.email) ||
    !isBoundedText(body.nombre, 150) ||
    !isUserRole(body.rol) ||
    !isAbsentOr(body.password, isPassword) ||
    !isAbsentOr(body.activo, isBoolean)
  ) {
    rejectValidation(
      res,
      'Datos de usuario inválidos: email, nombre (máx. 150), rol (ADMIN, GUARDA o INSTRUCTOR) y, opcionalmente, password (8 a 72 bytes) y activo.'
    );
    return;
  }
  next();
};

export const validatePatchUserPayload = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['nombre', 'rol', 'activo', 'password']) ||
    Object.keys(body).length === 0 ||
    !isAbsentOr(body.nombre, (v): v is string => isBoundedText(v, 150)) ||
    !isAbsentOr(body.rol, isUserRole) ||
    !isAbsentOr(body.activo, isBoolean) ||
    !isAbsentOr(body.password, isPassword)
  ) {
    rejectValidation(
      res,
      'Envía al menos uno de estos campos válidos: nombre, rol, activo o password (8 a 72 bytes).'
    );
    return;
  }
  next();
};

export const validateUserListQuery = (req: Request, res: Response, next: NextFunction): void => {
  const { rol, activo } = req.query;
  if (
    (rol !== undefined && !isUserRole(rol)) ||
    (activo !== undefined && activo !== 'true' && activo !== 'false')
  ) {
    rejectValidation(res, 'Filtros inválidos: rol debe ser ADMIN, GUARDA o INSTRUCTOR y activo true o false.');
    return;
  }
  next();
};
