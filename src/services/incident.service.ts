import { IncidentState } from '../domain/catalogs';
import { CreateIncidentRequestDTO, IncidentListFilters } from '../dtos/incident.dto';
import { DomainError } from '../errors/domain.error';
import { EquipmentRepository } from '../repositories/equipment.repository';
import { Incident, IncidentRepository } from '../repositories/incident.repository';

// Transiciones permitidas. No se puede retroceder ni repetir el mismo estado.
const ALLOWED_TRANSITIONS: Record<IncidentState, readonly IncidentState[]> = {
  PENDIENTE: ['EN_PROCESO', 'RESUELTA'],
  EN_PROCESO: ['RESUELTA'],
  RESUELTA: []
};

export class IncidentService {
  constructor(
    private readonly incidentRepository: IncidentRepository,
    private readonly equipmentRepository: EquipmentRepository
  ) {}

  public async createIncident(
    input: CreateIncidentRequestDTO,
    reportedBy: string
  ): Promise<Incident> {
    const equipmentId = input.equipmentId.toLowerCase();
    const equipment = await this.equipmentRepository.findById(equipmentId);
    if (!equipment) {
      throw new DomainError('VALIDATION_ERROR', 'El equipo indicado no existe.');
    }
    return this.incidentRepository.create({
      equipmentId: equipment.id,
      reportedBy,
      descripcion: input.descripcion.trim(),
      prioridad: input.prioridad
    });
  }

  public listIncidents(filters: IncidentListFilters = {}): Promise<Incident[]> {
    return this.incidentRepository.findAll({
      ...filters,
      ...(filters.equipmentId ? { equipmentId: filters.equipmentId.toLowerCase() } : {})
    });
  }

  public async updateStatus(id: string, status: IncidentState): Promise<Incident> {
    const current = await this.incidentRepository.findById(id);
    if (!current) {
      throw new DomainError('NOT_FOUND', `No existe una novedad con identificador ${id}.`);
    }
    if (!ALLOWED_TRANSITIONS[current.estado].includes(status)) {
      throw new DomainError(
        'CONFLICT',
        `No se puede pasar una novedad de ${current.estado} a ${status}.`
      );
    }
    const updated = await this.incidentRepository.updateStatus(id, current.estado, status);
    if (!updated) {
      throw new DomainError('CONFLICT', 'La novedad cambió de estado mientras se procesaba la solicitud.');
    }
    return updated;
  }
}
