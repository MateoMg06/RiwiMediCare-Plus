import { Request, Response } from 'express';
import { CreateMedicationDto, UpdateMedicationDto } from '../dto/medication.dto';
import { medicationService } from '../services/medication.service';

export class MedicationController {
  static async create(req: Request, res: Response): Promise<void> {
    res.status(201).json({ success: true, data: await medicationService.create(req.body as CreateMedicationDto) });
  }

  static async list(_req: Request, res: Response): Promise<void> {
    res.json({ success: true, data: await medicationService.list() });
  }

  static async getById(req: Request, res: Response): Promise<void> {
    res.json({ success: true, data: await medicationService.getById(String(req.params.id)) });
  }

  static async update(req: Request, res: Response): Promise<void> {
    const data = await medicationService.update(String(req.params.id), req.body as UpdateMedicationDto);
    res.json({ success: true, data });
  }

  static async delete(req: Request, res: Response): Promise<void> {
    await medicationService.delete(String(req.params.id));
    res.status(204).send();
  }
}
