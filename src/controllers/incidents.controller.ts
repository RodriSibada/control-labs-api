import { Request, Response } from 'express';
import { requireUser } from '../auth/require-user';
import { incidentService } from '../container';
import { IncidentPriority, IncidentState } from '../domain/catalogs';
import { CreateIncidentRequestDTO, UpdateIncidentStatusRequestDTO } from '../dtos/incident.dto';

export class IncidentsController {
  // El reportante siempre es el usuario autenticado.
  public static createIncident = async (
    req: Request<Record<string, string>, unknown, CreateIncidentRequestDTO>,
    res: Response
  ): Promise<void> => {
    const user = requireUser(req);
    const incident = await incidentService.createIncident(req.body, user.id);
    res.status(201).json({ success: true, data: incident });
  };

  // ADMIN ve el historial completo; GUARDA e INSTRUCTOR, solo lo que reportaron.
  public static getIncidentsByFilter = async (
    req: Request<
      Record<string, string>,
      unknown,
      unknown,
      { estado?: IncidentState; prioridad?: IncidentPriority; equipmentId?: string }
    >,
    res: Response
  ): Promise<void> => {
    const user = requireUser(req);
    const { estado, prioridad, equipmentId } = req.query;
    const incidents = await incidentService.listIncidents({
      ...(estado ? { estado } : {}),
      ...(prioridad ? { prioridad } : {}),
      ...(equipmentId ? { equipmentId } : {}),
      ...(user.rol === 'ADMIN' ? {} : { reportedBy: user.id })
    });
    res.status(200).json({ success: true, data: incidents });
  };

  // PATCH /incidents/:id/status → pendiente → en proceso → resuelta.
  public static updateIncidentStatus = async (
    req: Request<{ id: string }, unknown, UpdateIncidentStatusRequestDTO>,
    res: Response
  ): Promise<void> => {
    const incident = await incidentService.updateStatus(req.params.id, req.body.estado);
    res.status(200).json({ success: true, data: incident });
  };
}
