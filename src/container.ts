import { prisma } from './db/prisma';
import { PrismaDashboardRepository } from './repositories/prisma-dashboard.repository';
import { PrismaEquipmentRepository } from './repositories/prisma-equipment.repository';
import { PrismaIncidentRepository } from './repositories/prisma-incident.repository';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { PrismaRoomRepository } from './repositories/prisma-room.repository';
import { PrismaUserAdminRepository } from './repositories/prisma-user-admin.repository';
import { DashboardService } from './services/dashboard.service';
import { EquipmentService } from './services/equipment.service';
import { IncidentService } from './services/incident.service';
import { LoanService } from './services/loan.service';
import { RoomService } from './services/room.service';
import { UserService } from './services/user.service';

// Punto de composición: aquí se decide qué implementación concreta usa cada servicio.
const loanRepository = new PrismaLoanRepository(prisma);
const userRepository = new PrismaUserAdminRepository(prisma);
const roomRepository = new PrismaRoomRepository(prisma);
const equipmentRepository = new PrismaEquipmentRepository(prisma);
const incidentRepository = new PrismaIncidentRepository(prisma);
const dashboardRepository = new PrismaDashboardRepository(prisma);

export const loanService = new LoanService(loanRepository);
export const userService = new UserService(userRepository);
export const roomService = new RoomService(roomRepository);
export const equipmentService = new EquipmentService(equipmentRepository, roomRepository);
export const incidentService = new IncidentService(incidentRepository, equipmentRepository);
export const dashboardService = new DashboardService(dashboardRepository);
