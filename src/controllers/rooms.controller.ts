import { Request, Response } from 'express';
import { requireUser } from '../auth/require-user';
import { roomService } from '../container';
import { RoomState } from '../domain/catalogs';
import { CreateRoomRequestDTO, PatchRoomRequestDTO } from '../dtos/room.dto';

export class RoomsController {
  public static getRoomsByFilter = async (
    req: Request<Record<string, string>, unknown, unknown, { estado?: RoomState; bloque?: string }>,
    res: Response
  ): Promise<void> => {
    const { estado, bloque } = req.query;
    const rooms = await roomService.listRooms({
      ...(estado ? { estado } : {}),
      ...(bloque ? { bloque } : {})
    });
    res.status(200).json({ success: true, data: rooms });
  };

  public static createRoom = async (
    req: Request<Record<string, string>, unknown, CreateRoomRequestDTO>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.createRoom(req.body);
    res.status(201).json({ success: true, data: room });
  };

  // PATCH /rooms/:id → solo los atributos enviados (capacidad, estado, etc.).
  public static updateRoom = async (
    req: Request<{ id: string }, unknown, PatchRoomRequestDTO>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.updateRoom(req.params.id, req.body, requireUser(req));
    res.status(200).json({ success: true, data: room });
  };
}
