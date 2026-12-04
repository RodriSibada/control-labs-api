import { Router } from 'express';
import { UsersController } from '../controllers/users.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateCreateUserPayload,
  validatePatchUserPayload,
  validateUserListQuery
} from '../middlewares/validateUser.middleware';
import { validateUuidParam } from '../middlewares/validateParams.middleware';

const router = Router();
const validateUserId = validateUuidParam('usuario');

router.use(authenticate);
router.get('/', authorize('ADMIN'), validateUserListQuery, UsersController.getUsersByFilter);
router.post('/', authorize('ADMIN'), validateCreateUserPayload, UsersController.createUser);
// Cualquier rol autenticado entra; el servicio limita a no-ADMIN a su propio perfil.
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateUserId, UsersController.getUserById);
router.patch(
  '/:id',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateUserId,
  validatePatchUserPayload,
  UsersController.updateUser
);
router.delete('/:id', authorize('ADMIN'), validateUserId, UsersController.inactivateUserById);

export default router;
