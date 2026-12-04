import { NextFunction, Request, Response } from 'express';
import {
  EQUIPMENT_STATES,
  EQUIPMENT_TYPES,
  EquipmentState,
  EquipmentType,
  isOneOf
} from '../domain/catalogs';
import {
  hasOnlyKeys,
  isAbsentOr,
  isBoundedText,
  isPlainObject,
  isUuid,
  rejectValidation
} from './validation.helpers';

const isType = (value: unknown): value is EquipmentType => isOneOf(EQUIPMENT_TYPES, value);
const isState = (value: unknown): value is EquipmentState => isOneOf(EQUIPMENT_STATES, value);

export const MAX_PAGE_SIZE = 500;
export const DEFAULT_PAGE_SIZE = 100;

export const validateCreateEquipmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['placaSena', 'codigoActivo', 'tipo', 'roomId', 'estado']) ||
    !isBoundedText(body.placaSena, 50) ||
    !isBoundedText(body.codigoActivo, 100) ||
    !isType(body.tipo) ||
    !isUuid(body.roomId) ||
    !isAbsentOr(body.estado, isState)
  ) {
    rejectValidation(
      res,
      'Datos de equipo inválidos: placaSena, codigoActivo, tipo, roomId (UUID) y estado opcional.'
    );
    return;
  }
  next();
};

export const validatePatchEquipmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['estado', 'roomId']) ||
    Object.keys(body).length === 0 ||
    !isAbsentOr(body.estado, isState) ||
    !isAbsentOr(body.roomId, isUuid)
  ) {
    rejectValidation(
      res,
      'Envía al menos uno de estos campos válidos: estado (OPERATIVO, MANTENIMIENTO, FUERA_DE_SERVICIO) o roomId (UUID).'
    );
    return;
  }
  next();
};

const isIntegerText = (value: unknown, min: number, max: number): boolean =>
  typeof value === 'string' &&
  /^\d{1,9}$/.test(value) &&
  Number(value) >= min &&
  Number(value) <= max;

export const validateEquipmentListQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { roomId, estado, tipo, limit, offset } = req.query;
  if (
    (roomId !== undefined && !isUuid(roomId)) ||
    (estado !== undefined && !isState(estado)) ||
    (tipo !== undefined && !isType(tipo)) ||
    (limit !== undefined && !isIntegerText(limit, 1, MAX_PAGE_SIZE)) ||
    (offset !== undefined && !isIntegerText(offset, 0, 999_999_999))
  ) {
    rejectValidation(
      res,
      `Filtros inválidos: roomId (UUID), estado, tipo, limit (1 a ${MAX_PAGE_SIZE}) u offset (≥ 0).`
    );
    return;
  }
  next();
};
