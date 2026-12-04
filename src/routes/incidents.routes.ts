import { Router } from 'express';
import { IncidentsController } from '../controllers/incidents.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateCreateIncidentPayload,
  validateIncidentListQuery,
  validateIncidentStatusPayload
} from '../middlewares/validateIncident.middleware';
import { validateBigIntParam } from '../middlewares/validateParams.middleware';

const router = Router();

router.use(authenticate);
router.post(
  '/',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateCreateIncidentPayload,
  IncidentsController.createIncident
);
router.get(
  '/',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateIncidentListQuery,
  IncidentsController.getIncidentsByFilter
);
router.patch(
  '/:id/status',
  authorize('ADMIN', 'INSTRUCTOR'),
  validateBigIntParam('novedad'),
  validateIncidentStatusPayload,
  IncidentsController.updateIncidentStatus
);

export default router;
