import { NextFunction, Request, Response } from 'express';
import {
  INCIDENT_PRIORITIES,
  INCIDENT_STATES,
  IncidentPriority,
  IncidentState,
  isOneOf
} from '../domain/catalogs';
import {
  hasOnlyKeys,
  isBoundedText,
  isPlainObject,
  isUuid,
  rejectValidation
} from './validation.helpers';

const isPriority = (value: unknown): value is IncidentPriority => isOneOf(INCIDENT_PRIORITIES, value);
const isState = (value: unknown): value is IncidentState => isOneOf(INCIDENT_STATES, value);

// reportedBy no se acepta: la identidad del reportante sale del JWT.
export const validateCreateIncidentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['equipmentId', 'descripcion', 'prioridad']) ||
    !isUuid(body.equipmentId) ||
    !isBoundedText(body.descripcion, 2000) ||
    !isPriority(body.prioridad)
  ) {
    rejectValidation(
      res,
      'Datos de novedad inválidos: equipmentId (UUID), descripcion (máx. 2000) y prioridad (BAJA, MEDIA o ALTA).'
    );
    return;
  }
  next();
};

export const validateIncidentStatusPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (!isPlainObject(body) || !hasOnlyKeys(body, ['estado']) || !isState(body.estado)) {
    rejectValidation(res, 'Envía únicamente estado: PENDIENTE, EN_PROCESO o RESUELTA.');
    return;
  }
  next();
};

export const validateIncidentListQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { estado, prioridad, equipmentId } = req.query;
  if (
    (estado !== undefined && !isState(estado)) ||
    (prioridad !== undefined && !isPriority(prioridad)) ||
    (equipmentId !== undefined && !isUuid(equipmentId))
  ) {
    rejectValidation(res, 'Filtros inválidos: estado, prioridad o equipmentId (UUID).');
    return;
  }
  next();
};
