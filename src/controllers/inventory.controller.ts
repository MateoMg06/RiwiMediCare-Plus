/** Thin HTTP handlers for paginated inventory operations. */
import { NextFunction, Request, Response } from 'express';
import { CreateInventoryDto, InventoryQueryDto, UpdateInventoryDto } from '../dto/inventory.dto';
import inventoryService from '../services/inventory.service';

/** Converts validated query-string values into a typed inventory query. */
const getQuery = (req: Request): InventoryQueryDto => ({
  page: Number(req.query.page) || 1,
  limit: Math.min(Number(req.query.limit) || 10, 100),
  warehouseId: req.query.warehouseId ? Number(req.query.warehouseId) : undefined,
  medicationId: req.query.medicationId ? Number(req.query.medicationId) : undefined,
});

/** Creates stock for a unique warehouse-medication pair. */
export const createInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const inventory = await inventoryService.create(req.body as CreateInventoryDto);
    res.status(201).json({ success: true, data: inventory });
  } catch (error) {
    next(error);
  }
};

/** Returns a filtered, paginated list of active inventory records. */
export const listInventories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    res.status(200).json({ success: true, ...(await inventoryService.list(getQuery(req))) });
  } catch (error) {
    next(error);
  }
};

/** Returns one active inventory record by its numeric identifier. */
export const getInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    res.status(200).json({ success: true, data: await inventoryService.getById(id) });
  } catch (error) {
    next(error);
  }
};

/** Updates the available quantity of an inventory record. */
export const updateInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    const inventory = await inventoryService.update(id, req.body as UpdateInventoryDto);
    res.status(200).json({ success: true, data: inventory });
  } catch (error) {
    next(error);
  }
};

/** Soft-deletes an active inventory record. */
export const deleteInventory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    await inventoryService.delete(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
