import { RoomState } from '../domain/catalogs';

export interface CreateRoomRequestDTO {
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado?: RoomState;
}

export interface PatchRoomRequestDTO {
  nombre?: string;
  bloque?: string;
  capacidadPcs?: number;
  estado?: RoomState;
}

export interface RoomListFilters {
  estado?: RoomState;
  bloque?: string;
}
