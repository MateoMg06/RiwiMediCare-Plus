import { Request, Response } from 'express';
import { seedService } from '../services/seed.service';

export class SeedController {
  static async upload(req: Request, res: Response): Promise<void> {
    const summary = await seedService.import(req.file);
    res.status(201).json({ success: true, data: { message: 'Datos cargados correctamente', summary } });
  }
}
