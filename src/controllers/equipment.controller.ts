import { Request, Response } from 'express';
import { requireUser } from '../auth/require-user';
import { equipmentService } from '../container';
import { EquipmentState, EquipmentType } from '../domain/catalogs';
import { CreateEquipmentRequestDTO, PatchEquipmentRequestDTO } from '../dtos/equipment.dto';
import { DEFAULT_PAGE_SIZE } from '../middlewares/validateEquipment.middleware';

interface EquipmentQuery {
  roomId?: string;
  estado?: EquipmentState;
  tipo?: EquipmentType;
  limit?: string;
  offset?: string;
}

export class EquipmentController {
  public static createEquipment = async (
    req: Request<Record<string, string>, unknown, CreateEquipmentRequestDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.createEquipment(req.body);
    res.status(201).json({ success: true, data: equipment });
  };

  // GET /equipment            → todos (paginado)
  // GET /equipment?roomId=... → equipos de un ambiente
  public static getEquipmentByFilter = async (
    req: Request<Record<string, string>, unknown, unknown, EquipmentQuery>,
    res: Response
  ): Promise<void> => {
    const { roomId, estado, tipo, limit, offset } = req.query;
    const pageSize = limit === undefined ? DEFAULT_PAGE_SIZE : Number(limit);
    const start = offset === undefined ? 0 : Number(offset);
    const page = await equipmentService.listEquipment({
      ...(roomId ? { roomId } : {}),
      ...(estado ? { estado } : {}),
      ...(tipo ? { tipo } : {}),
      limit: pageSize,
      offset: start
    });
    res.status(200).json({
      success: true,
      data: page.items,
      meta: { total: page.total, limit: pageSize, offset: start }
    });
  };

  // PATCH /equipment/:id → estado técnico y/o ubicación (roomId).
  public static updateEquipment = async (
    req: Request<{ id: string }, unknown, PatchEquipmentRequestDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.updateEquipment(req.params.id, req.body, requireUser(req));
    res.status(200).json({ success: true, data: equipment });
  };
}
