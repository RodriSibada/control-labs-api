import { RoomState } from '../domain/catalogs';
import { RoomListFilters } from '../dtos/room.dto';

export interface Room {
  id: string;
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: RoomState;
}

export interface NewRoom {
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: RoomState;
}

export interface RoomChanges {
  nombre?: string;
  bloque?: string;
  capacidadPcs?: number;
  estado?: RoomState;
}

export interface RoomRepository {
  findAll(filters?: RoomListFilters): Promise<Room[]>;
  findById(id: string): Promise<Room | null>;
  create(input: NewRoom): Promise<Room>;
  update(id: string, changes: RoomChanges): Promise<Room | null>;
  countComputers(roomId: string): Promise<number>;
}
