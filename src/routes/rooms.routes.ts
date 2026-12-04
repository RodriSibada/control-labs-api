import { Router } from 'express';
import { RoomsController } from '../controllers/rooms.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validateUuidParam } from '../middlewares/validateParams.middleware';
import {
  validateCreateRoomPayload,
  validatePatchRoomPayload,
  validateRoomListQuery
} from '../middlewares/validateRoom.middleware';

const router = Router();

router.use(authenticate);
router.get(
  '/',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateRoomListQuery,
  RoomsController.getRoomsByFilter
);
router.post('/', authorize('ADMIN'), validateCreateRoomPayload, RoomsController.createRoom);
router.patch(
  '/:id',
  authorize('ADMIN', 'GUARDA'),
  validateUuidParam('ambiente'),
  validatePatchRoomPayload,
  RoomsController.updateRoom
);

export default router;
