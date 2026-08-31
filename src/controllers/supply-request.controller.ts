/** Thin HTTP handlers for supply request lifecycle operations. */
import { NextFunction, Request, Response } from 'express';
import {
  CreateSupplyRequestDto,
  SupplyRequestQueryDto,
  UpdateSupplyRequestDto,
  UpdateSupplyRequestStatusDto,
} from '../dto/supply-request.dto';
import { SupplyRequestStatus } from '../models/SupplyRequest';
import { getAuthenticatedUser } from '../middlewares/auth.middleware';
import supplyRequestService from '../services/supply-request.service';

/** Converts validated query-string values into a typed request-history query. */
const getQuery = (req: Request): SupplyRequestQueryDto => ({
  page: Number(req.query.page) || 1,
  limit: Math.min(Number(req.query.limit) || 10, 100),
  status: req.query.status as SupplyRequestStatus | undefined,
  clinicId: req.query.clinicId ? Number(req.query.clinicId) : undefined,
  medicationId: req.query.medicationId ? Number(req.query.medicationId) : undefined,
  warehouseId: req.query.warehouseId ? Number(req.query.warehouseId) : undefined,
});

/** Creates a request on behalf of the authenticated user. */
export const createSupplyRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const requestedById = getAuthenticatedUser(req).id;
    const request = await supplyRequestService.create(req.body as CreateSupplyRequestDto, requestedById);
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

/** Returns the complete filtered and paginated request history. */
export const listSupplyRequests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    res.status(200).json({ success: true, ...(await supplyRequestService.list(getQuery(req))) });
  } catch (error) {
    next(error);
  }
};

/** Returns only pending, approved, or dispatched requests. */
export const listActiveSupplyRequests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    res.status(200).json({ success: true, ...(await supplyRequestService.list(getQuery(req), true)) });
  } catch (error) {
    next(error);
  }
};

/** Returns the filtered request history for one clinic. */
export const getClinicHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const clinicId = parseInt(req.params.clinicId as string, 10);
    const result = await supplyRequestService.historyByClinic(clinicId, getQuery(req));
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

/** Returns one supply request with its related records. */
export const getSupplyRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    res.status(200).json({ success: true, data: await supplyRequestService.getById(id) });
  } catch (error) {
    next(error);
  }
};

/** Updates the mutable fields of a pending request. */
export const updateSupplyRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    const request = await supplyRequestService.update(id, req.body as UpdateSupplyRequestDto);
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

/** Applies a valid lifecycle transition to a request. */
export const updateSupplyRequestStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    const { status } = req.body as UpdateSupplyRequestStatusDto;
    const request = await supplyRequestService.updateStatus(id, status);
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

/** Soft-deletes a request and restores reserved stock when applicable. */
export const deleteSupplyRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    await supplyRequestService.delete(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
