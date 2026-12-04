import { Request, Response } from 'express';
import { requireUser } from '../auth/require-user';
import { UserRole } from '../auth/roles';
import { userService } from '../container';
import { CreateUserRequestDTO, PatchUserRequestDTO } from '../dtos/user.dto';

export class UsersController {
  public static getUsersByFilter = async (
    req: Request<Record<string, string>, unknown, unknown, { rol?: UserRole; activo?: string }>,
    res: Response
  ): Promise<void> => {
    const { rol, activo } = req.query;
    const users = await userService.listUsers({
      ...(rol ? { rol } : {}),
      ...(activo !== undefined ? { activo: activo === 'true' } : {})
    });
    res.status(200).json({ success: true, data: users });
  };

  public static createUser = async (
    req: Request<Record<string, string>, unknown, CreateUserRequestDTO>,
    res: Response
  ): Promise<void> => {
    const user = await userService.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  };

  public static getUserById = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const user = await userService.getUser(req.params.id, requireUser(req));
    res.status(200).json({ success: true, data: user });
  };

  // PATCH /users/:id → rol, estado de cuenta (activo), contraseña o nombre.
  public static updateUser = async (
    req: Request<{ id: string }, unknown, PatchUserRequestDTO>,
    res: Response
  ): Promise<void> => {
    const user = await userService.updateUser(req.params.id, req.body, requireUser(req));
    res.status(200).json({ success: true, data: user });
  };

  // DELETE /users/:id → eliminación lógica (activo = false).
  public static inactivateUserById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const user = await userService.deactivateUser(req.params.id, requireUser(req));
    res.status(200).json({ success: true, data: user });
  };
}
