import { EquipmentState, EquipmentType } from '../domain/catalogs';
import { EquipmentListFilters } from '../dtos/equipment.dto';

export interface Equipment {
  id: string;
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  roomId: string;
  estado: EquipmentState;
}

export interface NewEquipment {
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  roomId: string;
  estado: EquipmentState;
}

export interface EquipmentChanges {
  estado?: EquipmentState;
  roomId?: string;
}

export interface EquipmentPage {
  items: Equipment[];
  total: number;
}

export interface EquipmentRepository {
  findAll(filters: EquipmentListFilters): Promise<EquipmentPage>;
  findById(id: string): Promise<Equipment | null>;
  create(input: NewEquipment): Promise<Equipment>;
  update(id: string, changes: EquipmentChanges): Promise<Equipment | null>;
}
