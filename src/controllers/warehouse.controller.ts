import { Request, Response } from 'express';
import { CreateWarehouseDto, UpdateWarehouseDto } from '../dto/warehouse.dto';
import { warehouseService } from '../services/warehouse.service';

export class WarehouseController {
  static async create(req: Request, res: Response): Promise<void> {
    res.status(201).json({ success: true, data: await warehouseService.create(req.body as CreateWarehouseDto) });
  }

  static async list(_req: Request, res: Response): Promise<void> {
    res.json({ success: true, data: await warehouseService.list() });
  }

  static async getById(req: Request, res: Response): Promise<void> {
    res.json({ success: true, data: await warehouseService.getById(String(req.params.id)) });
  }

  static async update(req: Request, res: Response): Promise<void> {
    const data = await warehouseService.update(String(req.params.id), req.body as UpdateWarehouseDto);
    res.json({ success: true, data });
  }

  static async delete(req: Request, res: Response): Promise<void> {
    await warehouseService.delete(String(req.params.id));
    res.status(204).send();
  }
}
