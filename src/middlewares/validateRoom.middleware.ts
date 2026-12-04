import { NextFunction, Request, Response } from 'express';
import { isOneOf, ROOM_STATES, RoomState } from '../domain/catalogs';
import {
  hasOnlyKeys,
  isAbsentOr,
  isBoundedText,
  isNonNegativeInteger,
  isPlainObject,
  rejectValidation
} from './validation.helpers';

const FIELDS = ['nombre', 'bloque', 'capacidadPcs', 'estado'] as const;
const isRoomState = (value: unknown): value is RoomState => isOneOf(ROOM_STATES, value);
const isName = (value: unknown): value is string => isBoundedText(value, 100);
const isBlock = (value: unknown): value is string => isBoundedText(value, 50);

export const validateCreateRoomPayload = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, FIELDS) ||
    !isName(body.nombre) ||
    !isBlock(body.bloque) ||
    !isNonNegativeInteger(body.capacidadPcs) ||
    !isAbsentOr(body.estado, isRoomState)
  ) {
    rejectValidation(
      res,
      'Datos de ambiente inválidos: nombre (máx. 100), bloque (máx. 50), capacidadPcs (entero ≥ 0) y estado opcional (OPERATIVO, MANTENIMIENTO o INACTIVO).'
    );
    return;
  }
  next();
};

export const validatePatchRoomPayload = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, FIELDS) ||
    Object.keys(body).length === 0 ||
    !isAbsentOr(body.nombre, isName) ||
    !isAbsentOr(body.bloque, isBlock) ||
    !isAbsentOr(body.capacidadPcs, isNonNegativeInteger) ||
    !isAbsentOr(body.estado, isRoomState)
  ) {
    rejectValidation(
      res,
      'Envía al menos uno de estos campos válidos: nombre, bloque, capacidadPcs (entero ≥ 0) o estado.'
    );
    return;
  }
  next();
};

export const validateRoomListQuery = (req: Request, res: Response, next: NextFunction): void => {
  const { estado, bloque } = req.query;
  if (
    (estado !== undefined && !isRoomState(estado)) ||
    (bloque !== undefined && !isBlock(bloque))
  ) {
    rejectValidation(res, 'Filtros inválidos: estado (OPERATIVO, MANTENIMIENTO, INACTIVO) o bloque.');
    return;
  }
  next();
};
