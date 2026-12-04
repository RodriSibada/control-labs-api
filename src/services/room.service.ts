import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateRoomRequestDTO, PatchRoomRequestDTO, RoomListFilters } from '../dtos/room.dto';
import { DomainError } from '../errors/domain.error';
import { Room, RoomChanges, RoomRepository } from '../repositories/room.repository';

export class RoomService {
  constructor(private readonly roomRepository: RoomRepository) {}

  public listRooms(filters: RoomListFilters = {}): Promise<Room[]> {
    return this.roomRepository.findAll(filters);
  }

  public createRoom(input: CreateRoomRequestDTO): Promise<Room> {
    return this.roomRepository.create({
      nombre: input.nombre.trim(),
      bloque: input.bloque.trim(),
      capacidadPcs: input.capacidadPcs,
      estado: input.estado ?? 'OPERATIVO'
    });
  }

  public async updateRoom(
    id: string,
    input: PatchRoomRequestDTO,
    actor: AuthenticatedUser
  ): Promise<Room> {
    const roomId = id.toLowerCase();
    // GUARDA solo puede cambiar el estado del ambiente (p. ej. ponerlo en MANTENIMIENTO).
    if (actor.rol === 'GUARDA' && (input.nombre !== undefined || input.bloque !== undefined || input.capacidadPcs !== undefined)) {
      throw new DomainError('FORBIDDEN', 'Solo puedes cambiar el estado del ambiente.');
    }
    const current = await this.roomRepository.findById(roomId);
    if (!current) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${roomId}.`);
    }

    // Regla: no reducir la capacidad por debajo de los computadores ya instalados.
    if (input.capacidadPcs !== undefined && input.capacidadPcs < current.capacidadPcs) {
      const installed = await this.roomRepository.countComputers(roomId);
      if (input.capacidadPcs < installed) {
        throw new DomainError(
          'CONFLICT',
          `La capacidad no puede ser menor a los ${installed} computadores instalados en el ambiente.`
        );
      }
    }

    const changes: RoomChanges = {};
    if (input.nombre !== undefined) changes.nombre = input.nombre.trim();
    if (input.bloque !== undefined) changes.bloque = input.bloque.trim();
    if (input.capacidadPcs !== undefined) changes.capacidadPcs = input.capacidadPcs;
    if (input.estado !== undefined) changes.estado = input.estado;

    const updated = await this.roomRepository.update(roomId, changes);
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${roomId}.`);
    }
    return updated;
  }
}
