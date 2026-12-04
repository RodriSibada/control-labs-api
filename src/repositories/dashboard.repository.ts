export interface DashboardSummary {
  usuarios: { total: number; activos: number };
  ambientes: { total: number; activos: number };
  equipos: { total: number; operativos: number };
  novedades: { sinResolver: number; criticasSinResolver: number };
  generadoEn: string;
}

// Solo lectura: los contadores se calculan desde las tablas reales, sin duplicar datos.
export interface DashboardRepository {
  getSummary(): Promise<DashboardSummary>;
}
