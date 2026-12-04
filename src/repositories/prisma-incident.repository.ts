import { Incident as PrismaIncident, PrismaClient } from '@prisma/client';
import { INCIDENT_PRIORITIES, INCIDENT_STATES, IncidentState, isOneOf } from '../domain/catalogs';
import { IncidentListFilters } from '../dtos/incident.dto';
import { DomainError } from '../errors/domain.error';
import { Incident, IncidentRepository, NewIncident } from './incident.repository';
import { hasPrismaCode } from './prisma-errors';

export class PrismaIncidentRepository implements IncidentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: NewIncident): Promise<Incident> {
    try {
      const incident = await this.database.incident.create({
        data: {
          equipmentId: input.equipmentId,
          reportedBy: input.reportedBy,
          descripcion: input.descripcion,
          prioridad: input.prioridad
        }
      });
      return this.toDomain(incident);
    } catch (error) {
      if (hasPrismaCode(error, 'P2003')) {
        throw new DomainError('VALIDATION_ERROR', 'El equipo o el reportante indicados no existen.');
      }
      throw error;
    }
  }

  public async findAll(filters: IncidentListFilters = {}): Promise<Incident[]> {
    const incidents = await this.database.incident.findMany({
      where: {
        ...(filters.estado ? { estado: filters.estado } : {}),
        ...(filters.prioridad ? { prioridad: filters.prioridad } : {}),
        ...(filters.equipmentId ? { equipmentId: filters.equipmentId } : {}),
        ...(filters.reportedBy ? { reportedBy: filters.reportedBy } : {})
      },
      orderBy: { createdAt: 'desc' }
    });
    return incidents.map((incident) => this.toDomain(incident));
  }

  public async findById(id: string): Promise<Incident | null> {
    const incident = await this.database.incident.findUnique({ where: { id: BigInt(id) } });
    return incident ? this.toDomain(incident) : null;
  }

  public async updateStatus(
    id: string,
    expectedStatus: IncidentState,
    status: IncidentState
  ): Promise<Incident | null> {
    const result = await this.database.incident.updateMany({
      where: { id: BigInt(id), estado: expectedStatus },
      data: { estado: status }
    });
    return result.count === 0 ? null : this.findById(id);
  }

  private toDomain(incident: PrismaIncident): Incident {
    if (
      !isOneOf(INCIDENT_PRIORITIES, incident.prioridad) ||
      !isOneOf(INCIDENT_STATES, incident.estado)
    ) {
      throw new Error(`Prioridad o estado de novedad no reconocido: ${incident.id.toString()}`);
    }
    return {
      id: incident.id.toString(),
      equipmentId: incident.equipmentId,
      reportedBy: incident.reportedBy,
      descripcion: incident.descripcion,
      prioridad: incident.prioridad,
      estado: incident.estado,
      createdAt: incident.createdAt.toISOString()
    };
  }
}
