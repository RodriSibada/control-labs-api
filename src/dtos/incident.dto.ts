import { IncidentPriority, IncidentState } from '../domain/catalogs';

// reportedBy NO viaja en el body: sale del JWT.
export interface CreateIncidentRequestDTO {
  equipmentId: string;
  descripcion: string;
  prioridad: IncidentPriority;
}

export interface UpdateIncidentStatusRequestDTO {
  estado: IncidentState;
}

export interface IncidentListFilters {
  estado?: IncidentState;
  prioridad?: IncidentPriority;
  equipmentId?: string;
  reportedBy?: string;
}
