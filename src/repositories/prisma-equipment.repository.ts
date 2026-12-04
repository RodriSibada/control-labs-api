import { Equipment as PrismaEquipment, PrismaClient } from '@prisma/client';
import { EQUIPMENT_STATES, EQUIPMENT_TYPES, isOneOf } from '../domain/catalogs';
import { EquipmentListFilters } from '../dtos/equipment.dto';
import { DomainError } from '../errors/domain.error';
import {
  Equipment,
  EquipmentChanges,
  EquipmentPage,
  EquipmentRepository,
  NewEquipment
} from './equipment.repository';
import { hasPrismaCode } from './prisma-errors';

export class PrismaEquipmentRepository implements EquipmentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async findAll(filters: EquipmentListFilters): Promise<EquipmentPage> {
    const where = {
      ...(filters.roomId ? { roomId: filters.roomId } : {}),
      ...(filters.estado ? { estado: filters.estado } : {}),
      ...(filters.tipo ? { tipo: filters.tipo } : {})
    };
    const [items, total] = await Promise.all([
      this.database.equipment.findMany({
        where,
        orderBy: { codigoActivo: 'asc' },
        take: filters.limit,
        skip: filters.offset
      }),
      this.database.equipment.count({ where })
    ]);
    return { items: items.map((item) => this.toDomain(item)), total };
  }

  public async findById(id: string): Promise<Equipment | null> {
    const equipment = await this.database.equipment.findUnique({ where: { id } });
    return equipment ? this.toDomain(equipment) : null;
  }

  public async create(input: NewEquipment): Promise<Equipment> {
    try {
      const equipment = await this.database.equipment.create({ data: input });
      return this.toDomain(equipment);
    } catch (error) {
      throw this.translate(error);
    }
  }

  public async update(id: string, changes: EquipmentChanges): Promise<Equipment | null> {
    try {
      const equipment = await this.database.equipment.update({
        where: { id },
        data: { estado: changes.estado, roomId: changes.roomId }
      });
      return this.toDomain(equipment);
    } catch (error) {
      if (hasPrismaCode(error, 'P2025')) {
        return null;
      }
      throw this.translate(error);
    }
  }

  private translate(error: unknown): unknown {
    if (hasPrismaCode(error, 'P2002')) {
      return new DomainError('CONFLICT', 'Ya existe un equipo con esa placa SENA o código de activo.');
    }
    if (hasPrismaCode(error, 'P2003')) {
      return new DomainError('VALIDATION_ERROR', 'El ambiente indicado no existe.');
    }
    return error;
  }

  private toDomain(equipment: PrismaEquipment): Equipment {
    if (!isOneOf(EQUIPMENT_TYPES, equipment.tipo) || !isOneOf(EQUIPMENT_STATES, equipment.estado)) {
      throw new Error(`Tipo o estado de equipo no reconocido en la base de datos: ${equipment.id}`);
    }
    return {
      id: equipment.id,
      placaSena: equipment.placaSena,
      codigoActivo: equipment.codigoActivo,
      tipo: equipment.tipo,
      roomId: equipment.roomId,
      estado: equipment.estado
    };
  }
}
