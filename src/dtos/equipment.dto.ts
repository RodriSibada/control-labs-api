import { EquipmentState, EquipmentType } from '../domain/catalogs';

export interface CreateEquipmentRequestDTO {
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  roomId: string;
  estado?: EquipmentState;
}

// PATCH: estado técnico y/o ubicación (ambiente).
export interface PatchEquipmentRequestDTO {
  estado?: EquipmentState;
  roomId?: string;
}

export interface EquipmentListFilters {
  roomId?: string;
  estado?: EquipmentState;
  tipo?: EquipmentType;
  limit: number;
  offset: number;
}
