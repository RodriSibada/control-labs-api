import {
  CreateEquipmentRequestDTO,
  EquipmentListFilters,
  PatchEquipmentRequestDTO
} from '../dtos/equipment.dto';
import { EquipmentType } from '../domain/catalogs';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { DomainError } from '../errors/domain.error';
import {
  Equipment,
  EquipmentChanges,
  EquipmentPage,
  EquipmentRepository
} from '../repositories/equipment.repository';
import { Room, RoomRepository } from '../repositories/room.repository';

export class EquipmentService {
  constructor(
    private readonly equipmentRepository: EquipmentRepository,
    private readonly roomRepository: RoomRepository
  ) {}

  public listEquipment(filters: EquipmentListFilters): Promise<EquipmentPage> {
    return this.equipmentRepository.findAll({
      ...filters,
      ...(filters.roomId ? { roomId: filters.roomId.toLowerCase() } : {})
    });
  }

  public async createEquipment(input: CreateEquipmentRequestDTO): Promise<Equipment> {
    const room = await this.requireRoom(input.roomId.toLowerCase());
    await this.assertComputerSlot(room, input.tipo);
    return this.equipmentRepository.create({
      placaSena: input.placaSena.trim(),
      codigoActivo: input.codigoActivo.trim(),
      tipo: input.tipo,
      roomId: room.id,
      estado: input.estado ?? 'OPERATIVO'
    });
  }

  public async updateEquipment(
    id: string,
    input: PatchEquipmentRequestDTO,
    actor: AuthenticatedUser
  ): Promise<Equipment> {
    const equipmentId = id.toLowerCase();
    // INSTRUCTOR solo cambia el estado técnico; el traslado de ambiente es de ADMIN.
    if (actor.rol === 'INSTRUCTOR' && input.roomId !== undefined) {
      throw new DomainError('FORBIDDEN', 'Solo puedes cambiar el estado técnico del equipo.');
    }
    const current = await this.equipmentRepository.findById(equipmentId);
    if (!current) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${equipmentId}.`);
    }

    const changes: EquipmentChanges = {};
    if (input.estado !== undefined) changes.estado = input.estado;

    const targetRoomId = input.roomId?.toLowerCase();
    if (targetRoomId !== undefined && targetRoomId !== current.roomId.toLowerCase()) {
      // Regla: un equipo fuera de servicio no se traslada sin una operación autorizada.
      if (current.estado === 'FUERA_DE_SERVICIO' && input.estado !== 'OPERATIVO') {
        throw new DomainError(
          'CONFLICT',
          'Un equipo fuera de servicio no puede trasladarse a otro ambiente.'
        );
      }
      const target = await this.requireRoom(targetRoomId);
      if (target.estado !== 'OPERATIVO') {
        throw new DomainError('CONFLICT', 'El ambiente de destino no está operativo.');
      }
      await this.assertComputerSlot(target, current.tipo);
      changes.roomId = target.id;
    }

    const updated = await this.equipmentRepository.update(equipmentId, changes);
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${equipmentId}.`);
    }
    return updated;
  }

  private async requireRoom(roomId: string): Promise<Room> {
    const room = await this.roomRepository.findById(roomId);
    if (!room) {
      throw new DomainError('VALIDATION_ERROR', 'El ambiente indicado no existe.');
    }
    return room;
  }

  // Regla: los computadores instalados no pueden superar la capacidad del ambiente.
  private async assertComputerSlot(room: Room, tipo: EquipmentType): Promise<void> {
    if (tipo !== 'COMPUTADOR') {
      return;
    }
    const installed = await this.roomRepository.countComputers(room.id);
    if (installed + 1 > room.capacidadPcs) {
      throw new DomainError(
        'CONFLICT',
        `El ambiente ${room.nombre} ya alcanzó su capacidad de ${room.capacidadPcs} computadores.`
      );
    }
  }
}
