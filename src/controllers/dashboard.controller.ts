import { Request, Response } from 'express';
import { dashboardService } from '../container';

export class DashboardController {
  public static getSummary = async (_req: Request, res: Response): Promise<void> => {
    const summary = await dashboardService.getSummary();
    res.status(200).json({ success: true, data: summary });
  };
}
