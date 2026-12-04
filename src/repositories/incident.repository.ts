import { IncidentPriority, IncidentState } from '../domain/catalogs';
import { IncidentListFilters } from '../dtos/incident.dto';

export interface Incident {
  id: string;
  equipmentId: string;
  reportedBy: string;
  descripcion: string;
  prioridad: IncidentPriority;
  estado: IncidentState;
  createdAt: string;
}

export interface NewIncident {
  equipmentId: string;
  reportedBy: string;
  descripcion: string;
  prioridad: IncidentPriority;
}

export interface IncidentRepository {
  create(input: NewIncident): Promise<Incident>;
  findAll(filters?: IncidentListFilters): Promise<Incident[]>;
  findById(id: string): Promise<Incident | null>;
  // Actualización condicional (igual que loans): solo si el estado actual sigue siendo el esperado.
  updateStatus(
    id: string,
    expectedStatus: IncidentState,
    status: IncidentState
  ): Promise<Incident | null>;
}
