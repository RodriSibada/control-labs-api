import { PrismaClient, Room as PrismaRoom } from '@prisma/client';
import { isOneOf, ROOM_STATES } from '../domain/catalogs';
import { RoomListFilters } from '../dtos/room.dto';
import { DomainError } from '../errors/domain.error';
import { hasPrismaCode } from './prisma-errors';
import { NewRoom, Room, RoomChanges, RoomRepository } from './room.repository';

export class PrismaRoomRepository implements RoomRepository {
  constructor(private readonly database: PrismaClient) {}

  public async findAll(filters: RoomListFilters = {}): Promise<Room[]> {
    const rooms = await this.database.room.findMany({
      where: {
        ...(filters.estado ? { estado: filters.estado } : {}),
        ...(filters.bloque ? { bloque: filters.bloque } : {})
      },
      orderBy: { nombre: 'asc' }
    });
    return rooms.map((room) => this.toDomain(room));
  }

  public async findById(id: string): Promise<Room | null> {
    const room = await this.database.room.findUnique({ where: { id } });
    return room ? this.toDomain(room) : null;
  }

  public async create(input: NewRoom): Promise<Room> {
    try {
      const room = await this.database.room.create({ data: input });
      return this.toDomain(room);
    } catch (error) {
      if (hasPrismaCode(error, 'P2002')) {
        throw new DomainError('CONFLICT', 'Ya existe un ambiente con ese nombre.');
      }
      throw error;
    }
  }

  public async update(id: string, changes: RoomChanges): Promise<Room | null> {
    try {
      const room = await this.database.room.update({
        where: { id },
        data: {
          nombre: changes.nombre,
          bloque: changes.bloque,
          capacidadPcs: changes.capacidadPcs,
          estado: changes.estado
        }
      });
      return this.toDomain(room);
    } catch (error) {
      if (hasPrismaCode(error, 'P2025')) {
        return null;
      }
      if (hasPrismaCode(error, 'P2002')) {
        throw new DomainError('CONFLICT', 'Ya existe un ambiente con ese nombre.');
      }
      throw error;
    }
  }

  public countComputers(roomId: string): Promise<number> {
    return this.database.equipment.count({ where: { roomId, tipo: 'COMPUTADOR' } });
  }

  private toDomain(room: PrismaRoom): Room {
    if (!isOneOf(ROOM_STATES, room.estado)) {
      throw new Error(`Estado de ambiente no reconocido en la base de datos: ${room.estado}`);
    }
    return {
      id: room.id,
      nombre: room.nombre,
      bloque: room.bloque,
      capacidadPcs: room.capacidadPcs,
      estado: room.estado
    };
  }
}
