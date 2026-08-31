import { Request, Response } from 'express';
import {
  CreateSupplyRequestDto,
  SupplyRequestQueryDto,
  UpdateSupplyRequestDto,
  UpdateSupplyRequestStatusDto,
} from '../dto/supply-request.dto';
import { SupplyRequestStatus } from '../models/SupplyRequest';
import { supplyRequestService } from '../services/supply-request.service';

const queryFrom = (req: Request): SupplyRequestQueryDto => ({
  page: Number(req.query.page) || 1,
  limit: Math.min(Number(req.query.limit) || 10, 100),
  status: req.query.status as SupplyRequestStatus | undefined,
  clinicId: req.query.clinicId as string | undefined,
  medicationId: req.query.medicationId as string | undefined,
  warehouseId: req.query.warehouseId as string | undefined,
});

export class SupplyRequestController {
  static async create(req: Request, res: Response): Promise<void> {
    const data = await supplyRequestService.create(req.body as CreateSupplyRequestDto, req.auth!.id);
    res.status(201).json({ success: true, data });
  }

  static async list(req: Request, res: Response): Promise<void> {
    res.json({ success: true, ...(await supplyRequestService.list(queryFrom(req))) });
  }

  static async listActive(req: Request, res: Response): Promise<void> {
    res.json({ success: true, ...(await supplyRequestService.list(queryFrom(req), true)) });
  }

  static async historyByClinic(req: Request, res: Response): Promise<void> {
    const result = await supplyRequestService.historyByClinic(String(req.params.clinicId), queryFrom(req));
    res.json({ success: true, ...result });
  }

  static async getById(req: Request, res: Response): Promise<void> {
    res.json({ success: true, data: await supplyRequestService.getById(String(req.params.id)) });
  }

  static async update(req: Request, res: Response): Promise<void> {
    const data = await supplyRequestService.update(String(req.params.id), req.body as UpdateSupplyRequestDto);
    res.json({ success: true, data });
  }

  static async updateStatus(req: Request, res: Response): Promise<void> {
    const { status } = req.body as UpdateSupplyRequestStatusDto;
    const data = await supplyRequestService.updateStatus(String(req.params.id), status);
    res.json({ success: true, data });
  }

  static async delete(req: Request, res: Response): Promise<void> {
    await supplyRequestService.delete(String(req.params.id));
    res.status(204).send();
  }
}
