import { Request, Response } from 'express';
import { CreateInventoryDto, InventoryQueryDto, UpdateInventoryDto } from '../dto/inventory.dto';
import { inventoryService } from '../services/inventory.service';

const queryFrom = (req: Request): InventoryQueryDto => ({
  page: Number(req.query.page) || 1,
  limit: Math.min(Number(req.query.limit) || 10, 100),
  warehouseId: req.query.warehouseId as string | undefined,
  medicationId: req.query.medicationId as string | undefined,
});

export class InventoryController {
  static async create(req: Request, res: Response): Promise<void> {
    res.status(201).json({ success: true, data: await inventoryService.create(req.body as CreateInventoryDto) });
  }

  static async list(req: Request, res: Response): Promise<void> {
    res.json({ success: true, ...(await inventoryService.list(queryFrom(req))) });
  }

  static async getById(req: Request, res: Response): Promise<void> {
    res.json({ success: true, data: await inventoryService.getById(String(req.params.id)) });
  }

  static async update(req: Request, res: Response): Promise<void> {
    const data = await inventoryService.update(String(req.params.id), req.body as UpdateInventoryDto);
    res.json({ success: true, data });
  }

  static async delete(req: Request, res: Response): Promise<void> {
    await inventoryService.delete(String(req.params.id));
    res.status(204).send();
  }
}
