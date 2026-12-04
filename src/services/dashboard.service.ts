import { DashboardRepository, DashboardSummary } from '../repositories/dashboard.repository';

export class DashboardService {
  constructor(private readonly dashboardRepository: DashboardRepository) {}

  public getSummary(): Promise<DashboardSummary> {
    return this.dashboardRepository.getSummary();
  }
}
