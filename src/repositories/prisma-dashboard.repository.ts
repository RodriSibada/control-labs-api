import { PrismaClient } from '@prisma/client';
import { DashboardRepository, DashboardSummary } from './dashboard.repository';

export class PrismaDashboardRepository implements DashboardRepository {
  constructor(private readonly database: PrismaClient) {}

  public async getSummary(): Promise<DashboardSummary> {
    const [
      totalUsers,
      activeUsers,
      totalRooms,
      activeRooms,
      totalEquipment,
      operativeEquipment,
      openIncidents,
      criticalOpenIncidents
    ] = await Promise.all([
      this.database.user.count(),
      this.database.user.count({ where: { activo: true } }),
      this.database.room.count(),
      this.database.room.count({ where: { estado: 'OPERATIVO' } }),
      this.database.equipment.count(),
      this.database.equipment.count({ where: { estado: 'OPERATIVO' } }),
      this.database.incident.count({ where: { estado: { not: 'RESUELTA' } } }),
      this.database.incident.count({ where: { estado: { not: 'RESUELTA' }, prioridad: 'ALTA' } })
    ]);

    return {
      usuarios: { total: totalUsers, activos: activeUsers },
      ambientes: { total: totalRooms, activos: activeRooms },
      equipos: { total: totalEquipment, operativos: operativeEquipment },
      novedades: { sinResolver: openIncidents, criticasSinResolver: criticalOpenIncidents },
      generadoEn: new Date().toISOString()
    };
  }
}
