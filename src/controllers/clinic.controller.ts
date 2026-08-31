import { NextFunction, Request, Response } from 'express';
import { CreateClinicDto, UpdateClinicDto } from '../dto/clinic.dto';
import clinicService from '../services/clinic.service';

export const createClinic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const clinic = await clinicService.create(req.body as CreateClinicDto);
    res.status(201).json({ success: true, data: clinic });
  } catch (error) {
    next(error);
  }
};

export const listClinics = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    res.status(200).json({ success: true, data: await clinicService.list() });
  } catch (error) {
    next(error);
  }
};

export const getClinic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    res.status(200).json({ success: true, data: await clinicService.getById(id) });
  } catch (error) {
    next(error);
  }
};

export const updateClinic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    const clinic = await clinicService.update(id, req.body as UpdateClinicDto);
    res.status(200).json({ success: true, data: clinic });
  } catch (error) {
    next(error);
  }
};

export const deleteClinic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    await clinicService.delete(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
