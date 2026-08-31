import { NextFunction, Request, Response } from 'express';
import { CreateMedicationDto, UpdateMedicationDto } from '../dto/medication.dto';
import medicationService from '../services/medication.service';

export const createMedication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const medication = await medicationService.create(req.body as CreateMedicationDto);
    res.status(201).json({ success: true, data: medication });
  } catch (error) {
    next(error);
  }
};

export const listMedications = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    res.status(200).json({ success: true, data: await medicationService.list() });
  } catch (error) {
    next(error);
  }
};

export const getMedication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    res.status(200).json({ success: true, data: await medicationService.getById(id) });
  } catch (error) {
    next(error);
  }
};

export const updateMedication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    const medication = await medicationService.update(id, req.body as UpdateMedicationDto);
    res.status(200).json({ success: true, data: medication });
  } catch (error) {
    next(error);
  }
};

export const deleteMedication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    await medicationService.delete(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
