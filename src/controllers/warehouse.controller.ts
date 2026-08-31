import { NextFunction, Request, Response } from 'express';
import { CreateWarehouseDto, UpdateWarehouseDto } from '../dto/warehouse.dto';
import warehouseService from '../services/warehouse.service';

export const createWarehouse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const warehouse = await warehouseService.create(req.body as CreateWarehouseDto);
    res.status(201).json({ success: true, data: warehouse });
  } catch (error) {
    next(error);
  }
};

export const listWarehouses = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    res.status(200).json({ success: true, data: await warehouseService.list() });
  } catch (error) {
    next(error);
  }
};

export const getWarehouse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    res.status(200).json({ success: true, data: await warehouseService.getById(id) });
  } catch (error) {
    next(error);
  }
};

export const updateWarehouse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    const warehouse = await warehouseService.update(id, req.body as UpdateWarehouseDto);
    res.status(200).json({ success: true, data: warehouse });
  } catch (error) {
    next(error);
  }
};

export const deleteWarehouse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    await warehouseService.delete(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
