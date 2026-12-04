import { Router } from 'express';
import authRoutes from './auth.routes';
import dashboardRoutes from './dashboard.routes';
import equipmentRoutes from './equipment.routes';
import incidentsRoutes from './incidents.routes';
import loanRoutes from './loan.routes';
import roomsRoutes from './rooms.routes';
import usersRoutes from './users.routes';

const router = Router();
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/rooms', roomsRoutes);
router.use('/equipment', equipmentRoutes);
router.use('/incidents', incidentsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/loans', loanRoutes);

export default router;
