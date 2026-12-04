import { Router } from 'express';
import { EquipmentController } from '../controllers/equipment.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateCreateEquipmentPayload,
  validateEquipmentListQuery,
  validatePatchEquipmentPayload
} from '../middlewares/validateEquipment.middleware';
import { validateUuidParam } from '../middlewares/validateParams.middleware';

const router = Router();

router.use(authenticate);
router.get(
  '/',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateEquipmentListQuery,
  EquipmentController.getEquipmentByFilter
);
router.post(
  '/',
  authorize('ADMIN'),
  validateCreateEquipmentPayload,
  EquipmentController.createEquipment
);
router.patch(
  '/:id',
  authorize('ADMIN'),
  validateUuidParam('equipo'),
  validatePatchEquipmentPayload,
  EquipmentController.updateEquipment
);

export default router;
