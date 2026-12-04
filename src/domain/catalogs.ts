// Catálogos cerrados: deben coincidir con los CHECK de bd.sql.
export const ROOM_STATES = ['OPERATIVO', 'MANTENIMIENTO', 'INACTIVO'] as const;
export type RoomState = (typeof ROOM_STATES)[number];

export const EQUIPMENT_TYPES = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV'
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export const EQUIPMENT_STATES = ['OPERATIVO', 'MANTENIMIENTO', 'FUERA_DE_SERVICIO'] as const;
export type EquipmentState = (typeof EQUIPMENT_STATES)[number];

export const INCIDENT_PRIORITIES = ['BAJA', 'MEDIA', 'ALTA'] as const;
export type IncidentPriority = (typeof INCIDENT_PRIORITIES)[number];

export const INCIDENT_STATES = ['PENDIENTE', 'EN_PROCESO', 'RESUELTA'] as const;
export type IncidentState = (typeof INCIDENT_STATES)[number];

export const isOneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === 'string' && list.some((item) => item === value);
